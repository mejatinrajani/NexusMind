from typing import List
from langchain_core.tools import tool
from duckduckgo_search import DDGS
from flashrank import Ranker, RerankRequest
from app.database.chroma_client import ChromaManager
from app.database.neo4j_client import Neo4jManager
from app.logger import setup_logger

logger = setup_logger("core.tools")

_ranker = None


def get_ranker() -> Ranker:
    global _ranker
    if _ranker is None:
        logger.info("Initializing FlashRank Cross-Encoder model in memory...")
        _ranker = Ranker(model_name="ms-marco-MiniLM-L-12-v2")
    return _ranker


def _deduplicate_parents(reranked_results: List[dict], max_parents: int) -> List[dict]:
    """Ensures the same 1,200-char parent paragraph isn't injected multiple times."""
    unique = []
    seen_parents = set()
    for chunk in reranked_results:
        meta = chunk.get("meta", {})
        parent_key = meta.get("parent_id") or chunk.get("text")
        if parent_key in seen_parents:
            continue
        seen_parents.add(parent_key)
        unique.append(chunk)
        if len(unique) >= max_parents:
            break
    return unique


@tool
def vector_search_tool(query: str, chatbot_id: str) -> str:
    """
    Executes semantic similarity search in ChromaDB, reranks with FlashRank,
    and returns unique Small-to-Big parent context blocks.
    """
    logger.info(f"Agent invoked Vector Search for chatbot '{chatbot_id}' with query: '{query}'")
    chroma_mgr = ChromaManager()

    try:
        results = chroma_mgr.similarity_search(chatbot_id=chatbot_id, query=query, limit=15)
        if not results:
            return "No relevant semantic context found in the vector database for this query."

        ranker = get_ranker()
        passages = [
            {"id": i, "text": res["content"], "meta": res.get("metadata", {})}
            for i, res in enumerate(results)
        ]

        rerank_req = RerankRequest(query=query, passages=passages)
        reranked_results = ranker.rerank(rerank_req)
        top_chunks = _deduplicate_parents(reranked_results, max_parents=4)

        formatted_context = "--- Vector Semantic Matches (Reranked) ---\n"
        for chunk in top_chunks:
            meta = chunk.get("meta", {})
            source = meta.get("source", "Unknown Document")
            page = meta.get("page", "N/A")
            full_text = meta.get("parent_text", chunk["text"])
            formatted_context += f"[Source: {source} | Page: {page}]\n{full_text}\n\n"

        return formatted_context
    except Exception as e:
        logger.error(f"Vector search tool execution failed: {str(e)}")
        return "Error executing vector search."


@tool
def graph_search_tool(entities: List[str], chatbot_id: str) -> str:
    """
    Traverses Neo4j Knowledge Graph using actual relationship labels (r.type).
    Falls back to reranked Vector DB if Graph is offline or empty.
    """
    logger.info(f"Agent invoked Graph Search for chatbot '{chatbot_id}' analyzing entities: {entities}")

    if not entities:
        return "No entities provided for graph traversal."

    # Fixed: coalesce(r.type, type(r)) returns actual semantic relation labels instead of 'RELATES_TO'
    cypher_query = """
    UNWIND $entities AS entity_name
    MATCH (n:Entity {chatbot_id: $chatbot_id})
    WHERE toLower(n.name) CONTAINS toLower(entity_name)
    MATCH (n)-[r]-(connected:Entity {chatbot_id: $chatbot_id})
    RETURN n.name AS source, coalesce(r.type, type(r)) AS relationship, connected.name AS target
    LIMIT 30
    """

    graph_failed_or_empty = False

    try:
        neo4j_mgr = Neo4jManager()
        results = neo4j_mgr.execute_read(cypher_query, {"entities": entities, "chatbot_id": chatbot_id})

        if results:
            formatted_graph = "--- Knowledge Graph Relationships ---\n"
            for record in results:
                formatted_graph += f"({record['source']}) --[{record['relationship']}]--> ({record['target']})\n"
            return formatted_graph

        logger.warning("Graph is online but found no relations. Triggering Vector Fallback.")
        graph_failed_or_empty = True
    except Exception as e:
        logger.warning(f"Neo4j Graph offline or unreachable: {str(e)}. Triggering Vector Fallback.")
        graph_failed_or_empty = True

    if graph_failed_or_empty:
        try:
            chroma_mgr = ChromaManager()
            fallback_query = " ".join(entities)
            vector_results = chroma_mgr.similarity_search(chatbot_id, fallback_query, limit=12)

            if not vector_results:
                return "Graph data missing, and Vector fallback found no matching documents either."

            ranker = get_ranker()
            passages = [
                {"id": i, "text": res["content"], "meta": res.get("metadata", {})}
                for i, res in enumerate(vector_results)
            ]

            rerank_req = RerankRequest(query=fallback_query, passages=passages)
            reranked_results = _deduplicate_parents(ranker.rerank(rerank_req), max_parents=3)

            formatted_fallback = "--- Vector Semantic Matches (Reranked Fallback) ---\n"
            for chunk in reranked_results:
                meta = chunk.get("meta", {})
                source = meta.get("source", "Unknown Document")
                full_text = meta.get("parent_text", chunk["text"])
                formatted_fallback += f"\n{full_text}\n\n"

            guardrail = (
                "[SYSTEM OVERRIDE - CRITICAL]: You are currently reading from flat vector fragments because the relational Graph is offline or empty. "
                "Do NOT assume structural connections between entities. If the exact answer is not explicitly in the context below, state: "
                "'I am operating in fallback mode and cannot confirm that information.'\n\n"
            )
            return guardrail + formatted_fallback
        except Exception as vector_e:
            logger.error(f"Catastrophic failure: Vector fallback also crashed: {str(vector_e)}")
            return "Error: Both the Graph and Vector databases are currently unavailable."


@tool
def web_search_tool(query: str) -> str:
    """Executes a live internet search using DuckDuckGo."""
    logger.info(f"Agent invoked Web Search Fallback for query: '{query}'")
    try:
        ddgs = DDGS()
        results = list(ddgs.text(query, max_results=3))
        if not results:
            return "Web search returned no results."

        formatted_web = "--- Live Web Search Fallback ---\n"
        for res in results:
            formatted_web += f"Title: {res.get('title')}\nSource: {res.get('href')}\nSummary: {res.get('body')}\n\n"
        return formatted_web
    except Exception as e:
        logger.error(f"Web search tool execution failed: {str(e)}")
        return "Error executing external web search. The service might be rate-limited."