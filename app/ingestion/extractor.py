from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import List, Dict, Any, Tuple
from langchain_core.prompts import ChatPromptTemplate
from app.core.llm_router import llm_router
from app.database.neo4j_client import Neo4jManager
from app.database.chroma_client import ChromaManager
from app.logger import setup_logger

logger = setup_logger("ingestion.extractor")


class GraphExtractor:
    """
    High-throughput Hybrid RAG ingestion engine:
    - Batch-upserts all child chunks into ChromaDB in a single operation.
    - Extracts Knowledge Graph entities/relations once per unique parent chunk in parallel
      via the cascading multi-provider LLMRouter.
    - Commits deduplicated entities and relationships to Neo4j in 2 batched UNWIND transactions.
    """

    def __init__(self):
        try:
            self.neo4j_mgr = Neo4jManager()
            if not self.neo4j_mgr.driver:
                self.neo4j_mgr = None
        except Exception as e:
            logger.error(f"Neo4j is offline. Graph extraction disabled for this session: {str(e)}")
            self.neo4j_mgr = None

        self.chroma_mgr = ChromaManager()

        self.extraction_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are an expert Knowledge Graph extraction system.\n"
                "Extract core entities and relationships from the provided text.\n"
                "Respond ONLY with a valid JSON object using this exact structure:\n"
                '{{"entities": [{{"name": "Entity Name", "type": "Company|Person|Policy|Process|Tool|Place|Service|Concept"}}], '
                '"relationships": [{{"source": "Source Name", "target": "Target Name", "type": "RELATION_TYPE"}}]}}\n'
                "Keep relationship types concise in UPPER_SNAKE_CASE (e.g., USES, PART_OF, CONNECTS_TO, OWNED_BY).\n"
                "If no clear entities or relationships exist, return {{\"entities\": [], \"relationships\": []}}.\n"
                "Do not include markdown fences or extra text."
            )),
            ("human", "Text:\n{text_chunk}"),
        ])

    def _normalize_graph_payload(self, parsed: Any) -> Dict[str, List[Dict[str, str]]]:
        if not isinstance(parsed, dict):
            return {"entities": [], "relationships": []}

        clean_entities: List[Dict[str, str]] = []
        for ent in parsed.get("entities") or []:
            if isinstance(ent, dict) and ent.get("name"):
                clean_entities.append({
                    "name": str(ent["name"]).strip()[:120],
                    "type": str(ent.get("type") or "Entity").strip()[:60],
                })

        clean_relationships: List[Dict[str, str]] = []
        for rel in parsed.get("relationships") or []:
            if isinstance(rel, dict) and rel.get("source") and rel.get("target"):
                rel_type = str(rel.get("type") or "RELATES_TO").strip().upper().replace(" ", "_")
                clean_relationships.append({
                    "source": str(rel["source"]).strip()[:120],
                    "target": str(rel["target"]).strip()[:120],
                    "type": rel_type[:60] or "RELATES_TO",
                })

        return {"entities": clean_entities, "relationships": clean_relationships}

    def _extract_from_llm(self, text_chunk: str) -> Dict[str, List[Dict[str, str]]]:
        bounded_chunk = (text_chunk or "").strip()[:4000]
        if not bounded_chunk:
            return {"entities": [], "relationships": []}

        try:
            parsed = llm_router.invoke_json(
                workload="extract",
                prompt=self.extraction_prompt,
                variables={"text_chunk": bounded_chunk},
                temperature=0.0,
            )
            return self._normalize_graph_payload(parsed)
        except Exception as e:
            logger.error(f"Graph LLM extraction failed across all fallback models: {str(e)}")
            return {"entities": [], "relationships": []}

    def ingest_chunks(self, chatbot_id: str, chunks: List[Dict[str, Any]], max_workers: int = 4) -> Tuple[bool, bool]:
        """
        Ingests a full document's chunks in batch:
        1. All child chunks -> ChromaDB (1 batch upsert).
        2. Unique parent texts -> parallel LLM extraction -> 2 batched Neo4j writes.
        Returns (vector_success, graph_success).
        """
        if not chunks:
            return False, False

        # --- 1. Batched ChromaDB Upsert (all child chunks at once) ---
        vector_success = False
        try:
            texts = [c["text"] for c in chunks]
            metadatas = [c["metadata"] for c in chunks]
            ids = [c["metadata"].get("chunk_id", c["id"]) for c in chunks]

            vector_success = self.chroma_mgr.add_documents(
                chatbot_id=chatbot_id,
                texts=texts,
                metadatas=metadatas,
                ids=ids,
            )
        except Exception as e:
            logger.error(f"Batched ChromaDB upsert failed for '{chatbot_id}': {str(e)}", exc_info=True)

        # --- 2. Deduplicate into Unique Parent Chunks for Graph Extraction ---
        graph_success = False
        if not self.neo4j_mgr:
            logger.warning(f"Skipping graph ingestion for '{chatbot_id}' because Neo4j is offline.")
            return vector_success, False

        unique_parents: Dict[str, str] = {}
        for c in chunks:
            meta = c.get("metadata", {})
            parent_id = meta.get("parent_id") or meta.get("chunk_id") or c["id"]
            if parent_id not in unique_parents:
                unique_parents[parent_id] = meta.get("parent_text") or c["text"]

        logger.info(
            f"Extracting Knowledge Graph for '{chatbot_id}' from {len(unique_parents)} unique parents "
            f"(reduced from {len(chunks)} child chunks) using {max_workers} parallel workers..."
        )

        # Canonical entity map (lowercase key -> {name, type}) to prevent duplicate nodes
        entities_by_key: Dict[str, Dict[str, str]] = {}
        relationships_by_key: Dict[Tuple[str, str, str], Dict[str, str]] = {}

        def process_parent(parent_id: str, parent_text: str):
            return parent_id, self._extract_from_llm(parent_text)

        try:
            with ThreadPoolExecutor(max_workers=max_workers) as executor:
                futures = [
                    executor.submit(process_parent, pid, ptext)
                    for pid, ptext in unique_parents.items()
                ]
                for future in as_completed(futures):
                    parent_id, graph_data = future.result()

                    for ent in graph_data.get("entities", []):
                        key = ent["name"].lower()
                        if key not in entities_by_key:
                            entities_by_key[key] = ent

                    for rel in graph_data.get("relationships", []):
                        src_key = rel["source"].lower()
                        tgt_key = rel["target"].lower()

                        # Ensure both relationship endpoints exist in entities so MATCH never drops edges
                        if src_key not in entities_by_key:
                            entities_by_key[src_key] = {"name": rel["source"], "type": "Entity"}
                        if tgt_key not in entities_by_key:
                            entities_by_key[tgt_key] = {"name": rel["target"], "type": "Entity"}

                        canonical_src = entities_by_key[src_key]["name"]
                        canonical_tgt = entities_by_key[tgt_key]["name"]
                        rel_key = (src_key, tgt_key, rel["type"])

                        if rel_key not in relationships_by_key:
                            relationships_by_key[rel_key] = {
                                "source": canonical_src,
                                "target": canonical_tgt,
                                "type": rel["type"],
                                "source_chunk": parent_id,
                            }

            all_entities = list(entities_by_key.values())
            all_relationships = list(relationships_by_key.values())

            # --- 3. Two Batched Neo4j Write Transactions ---
            if all_entities:
                entity_query = """
                UNWIND $entities AS ent
                MERGE (n:Entity {name: ent.name, chatbot_id: $chatbot_id})
                ON CREATE SET n.type = ent.type, n.created_at = timestamp()
                ON MATCH SET n.type = CASE WHEN n.type = 'Entity' THEN ent.type ELSE n.type END
                """
                self.neo4j_mgr.execute_write(
                    entity_query,
                    {"entities": all_entities, "chatbot_id": chatbot_id},
                )

            if all_relationships:
                relationship_query = """
                UNWIND $relationships AS rel
                MATCH (source:Entity {name: rel.source, chatbot_id: $chatbot_id})
                MATCH (target:Entity {name: rel.target, chatbot_id: $chatbot_id})
                MERGE (source)-[r:RELATES_TO {type: rel.type, chatbot_id: $chatbot_id}]->(target)
                ON CREATE SET r.created_at = timestamp(), r.source_chunk = rel.source_chunk
                """
                self.neo4j_mgr.execute_write(
                    relationship_query,
                    {"relationships": all_relationships, "chatbot_id": chatbot_id},
                )

            logger.info(
                f"Batched Neo4j commit complete for '{chatbot_id}': "
                f"{len(all_entities)} unique entities, {len(all_relationships)} unique relations."
            )
            graph_success = True
        except Exception as e:
            logger.error(f"Batched graph ingestion failed for '{chatbot_id}': {str(e)}", exc_info=True)

        return vector_success, graph_success

    def write_chunk_to_graph(self, chatbot_id: str, chunk_data: Dict[str, Any]) -> bool:
        """Backward-compatible single-chunk entry point."""
        vec_ok, graph_ok = self.ingest_chunks(chatbot_id=chatbot_id, chunks=[chunk_data], max_workers=1)
        return vec_ok or graph_ok