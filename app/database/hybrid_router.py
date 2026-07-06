import os
from typing import List, Dict, Any, Tuple
from app.database.neo4j_client import Neo4jManager
from app.database.chroma_client import ChromaManager
from app.logger import setup_logger

logger = setup_logger("database.hybrid_router")

class HybridRouter:
    """
    Handles secure query routing with a safe fallback loop.
    Prioritizes deep Graph relation structures; falls back to flat Vector semantic spaces.
    """
    def __init__(self):
        self.neo4j_mgr = Neo4jManager()
        self.chroma_mgr = ChromaManager()

    def retrieve_context(self, chatbot_id: str, query: str) -> Tuple[str, List[str], str]:
        """
        Queries Neo4j Graph mapping. If offline or empty, handles safe fallback routing to ChromaDB.
        Returns:
            - context_text (str): Extracted context chunks for prompt injection.
            - routing_trace (List[str]): List of execution updates to feed back to the UI.
            - fallback_status (str): Current active operational mode ('graph_mode' | 'vector_fallback')
        """
        trace = []
        
        # Cypher script to gather immediate neighboring entity node matches within our chatbot workspace boundary
        graph_query = """
        MATCH (n:Entity {chatbot_id: $chatbot_id})
        WHERE toLower(n.name) CONTAINS toLower($query) OR toLower(n.type) CONTAINS toLower($query)
        MATCH (n)-[r:RELATES_TO {chatbot_id: $chatbot_id}]-(target:Entity)
        RETURN n.name AS source, n.type AS source_type, r.type AS relation, target.name AS target_node
        LIMIT 15
        """

        try:
            logger.info("Executing Primary Execution Routine: Graph Retrieval Stage.")
            graph_results = self.neo4j_mgr.execute_read(graph_query, {"chatbot_id": chatbot_id, "query": query})
            
            if graph_results:
                context_blocks = []
                for record in graph_results:
                    context_blocks.append(f"({record['source']}:{record['source_type']}) -[{record['relation']}]-> ({record['target_node']})")
                
                trace.append("Queried Knowledge Graph Entities")
                trace.append("Extracted Semantic Relation Map")
                
                logger.info(f"Retrieved {len(context_blocks)} relationships securely from Neo4j.")
                return "\n".join(context_blocks), trace, "graph_mode"
            
            trace.append("Graph returned empty dataset")
            logger.warning("Graph map lookup came up empty. Routing lookup request to Vector Engine.")
            
        except Exception as graph_err:
            # 🚨 Anti-Crash Intercept: Neo4j is offline or unavailable
            logger.error(f"Graph Database Subsystem Offline! Intercepting crash metrics. Error: {str(graph_err)}")
            trace.append("Primary Knowledge Graph Offline")

        # 🪵 FALLBACK LAYER: Execute chroma similarity search
        trace.append("Activated ChromaDB Fallback Engine")
        logger.info("Executing Secondary Recovery Routine: Vector Similarity Check.")
        
        vector_results = self.chroma_mgr.similarity_search(chatbot_id=chatbot_id, query=query, limit=4)
        
        if not vector_results:
            trace.append("No context found in vector storage")
            return "", trace, "vector_fallback"

        context_blocks = [res["content"] for res in vector_results]
        trace.append("Extracted Flat Vector Document Chunks")
        
        return "\n\n".join(context_blocks), trace, "vector_fallback"