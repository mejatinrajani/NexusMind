from typing import Dict, Any, List
from typing_extensions import TypedDict
from langchain_core.messages import BaseMessage
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import StateGraph, END
from app.database.sql_client import get_bot
from app.config import settings
from app.logger import setup_logger
from app.core.agents import AgentManager
from app.core.tools import vector_search_tool, graph_search_tool, web_search_tool

logger = setup_logger("core.graph")

class GraphState(TypedDict):
    question: str
    chat_history: List[Dict[str, str]]
    optimized_query: str  
    chatbot_id: str
    system_prompt: str
    datasource: str
    documents: str
    steps: List[str]
    is_verified: bool
    retry_count: int
    generation: str

class GraphEngine:
    def __init__(self):
        self.agents = AgentManager()
        self.generation_llm = ChatGroq(
            temperature=0.3,
            groq_api_key=settings.GROQ_API_KEY_2,
            model_name=settings.REASONING_LLM
        )
        self.workflow = self._compile_workflow()


    def node_increment_retry(self, state: GraphState) -> Dict[str, Any]:
        logger.info("=== LangGraph Execution Block: Incrementing Retry Counter ===")
        current_retry = state.get("retry_count", 0)
        current_steps = state.get("steps", [])
        
        current_steps.append("hallucination_detected_regenerating")
        
        return {
            "retry_count": current_retry + 1,
            "is_verified": False,
            "steps": current_steps
        }

    def _compile_workflow(self) -> StateGraph:
        builder = StateGraph(GraphState)
        
        builder.add_node("rewriter_node", self.node_rewrite_query)
        builder.add_node("router_node", self.node_route_query)
        builder.add_node("vector_retriever", self.node_retrieve_vector)
        builder.add_node("graph_retriever", self.node_retrieve_graph)
        builder.add_node("web_retriever", self.node_retrieve_web)
        builder.add_node("compressor_node", self.node_compress_context)
        builder.add_node("generator_node", self.node_generate_answer)
        builder.add_node("increment_retry_node", self.node_increment_retry)
        
        builder.set_entry_point("rewriter_node")
        
        builder.add_edge("rewriter_node", "router_node")
        
        # 🚨 1. NEW: Connect the router to the rest of the graph using your method
        builder.add_conditional_edges(
            "router_node",
            self.decide_next_hop,
            {
                "vector": "vector_retriever",
                "graph": "graph_retriever",
                "web": "web_retriever",
                "direct_answer": "generator_node" # Skip retrieval for conversational chat
            }
        )
        
        # Route all retrievers into the compressor node instead of the generator
        builder.add_edge("vector_retriever", "compressor_node")
        builder.add_edge("graph_retriever", "compressor_node")
        builder.add_edge("web_retriever", "compressor_node")
        builder.add_edge("compressor_node", "generator_node")
        
        # 🚨 2. FIX: The conditional edge must be the ONLY exit from generator_node
        builder.add_conditional_edges(
            "generator_node",
            self.check_hallucinations,
            {
                "useful": END,
                "hallucinated": "increment_retry_node" # Routes to the new state-mutating node
            }
        )
        builder.add_edge("increment_retry_node", "generator_node")
        
        return builder.compile()

    def check_hallucinations(self, state: GraphState) -> str:
        """Determines if the generated answer is safe to return to the user."""
        generation = state.get("generation", "")
        documents = state.get("documents", "")
        retry_count = state.get("retry_count", 0)
        
        # 🚨 Safety Cap
        if retry_count >= 2:
            logger.warning("Max hallucination retries reached (2/2). Forcing exit to prevent infinite loop.")
            # Note: We cannot set state["is_verified"] = False here. 
            # If you need that tracked, it must be done in the final generator node based on retry_count.
            return "useful"

        score = self.agents.grade_hallucination(generation, documents)
        
        if score == "yes":
            logger.info("Answer passed hallucination checks. Returning to user.")
            return "useful"
        else:
            logger.warning(f"Hallucination detected! Attempt {retry_count + 1}/2 - Routing to retry node.")
            # ONLY return the route. The state mutation happens in node_increment_retry.
            return "hallucinated"

# --- Add this new node execution method to your GraphEngine class ---
    def node_compress_context(self, state: GraphState) -> Dict[str, Any]:
        logger.info("=== LangGraph Execution Block: Context Extractive Compression ===")
        # Use the optimized query to ensure the compressor knows exactly what to look for
        search_query = state.get("optimized_query", state["question"])
        documents = state.get("documents", "")
        
        compressed_docs = self.agents.compress_context(search_query, documents)
        
        current_steps = state.get("steps", [])
        current_steps.append("context_compressed")
        
        return {"documents": compressed_docs, "steps": current_steps}

    def node_rewrite_query(self, state: GraphState) -> Dict[str, Any]:
        logger.info("=== LangGraph Execution Block: Query Optimization ===")
        question = state["question"]
        chat_history = state.get("chat_history", []) 
        
        # <--- 2. Pass both question and history to the agent
        optimized = self.agents.rewrite_query(question, chat_history) 
        
        current_steps = state.get("steps", [])
        current_steps.append("query_optimized")
        
        return {"optimized_query": optimized, "steps": current_steps}

    def node_route_query(self, state: GraphState) -> Dict[str, Any]:
        logger.info("=== LangGraph Execution Block: Supervisor Routing ===")
        # Use the optimized query to make routing decisions
        search_query = state.get("optimized_query", state["question"])
        decision = self.agents.route_question(search_query)
        
        current_steps = state.get("steps", [])
        current_steps.append(f"routed_to_{decision.datasource}")
        
        return {
            "datasource": decision.datasource,
            "steps": current_steps
        }

    def node_retrieve_vector(self, state: GraphState) -> Dict[str, Any]:
        logger.info("=== LangGraph Execution Block: ChromaDB Vector Retrieval ===")
        # Use the optimized query to search the database
        search_query = state.get("optimized_query", state["question"])
        chatbot_id = state["chatbot_id"]
        
        context = vector_search_tool.invoke({"query": search_query, "chatbot_id": chatbot_id})
        grade = self.agents.grade_document_relevance(search_query, context)
        
        current_steps = state.get("steps", [])
        current_steps.append("vector_retrieval_executed")
        
        if grade.score == "no":
            logger.warning("Retrieved vector context scored irrelevant. Diverting to web fallback channel.")
            current_steps.append("graded_irrelevant_diverting_to_web")
            return {"documents": "", "datasource": "web", "steps": current_steps}
            
        return {"documents": context, "steps": current_steps}

    def node_retrieve_graph(self, state: GraphState) -> Dict[str, Any]:
        logger.info("=== LangGraph Execution Block: Neo4j Graph Retrieval ===")
        search_query = state.get("optimized_query", state["question"])
        chatbot_id = state["chatbot_id"]
        
        entities = [word.strip(",.?!") for word in search_query.split() if word[0].isupper()]
        if not entities:
            entities = [search_query]
            
        context = graph_search_tool.invoke({"entities": entities, "chatbot_id": chatbot_id})
        
        current_steps = state.get("steps", [])
        current_steps.append("graph_retrieval_executed")
        return {"documents": context, "steps": current_steps}

    def node_retrieve_web(self, state: GraphState) -> Dict[str, Any]:
        logger.info("=== LangGraph Execution Block: External Web Fallback Invocations ===")
        search_query = state.get("optimized_query", state["question"])
        
        context = web_search_tool.invoke({"query": search_query})
        
        current_steps = state.get("steps", [])
        current_steps.append("web_fallback_executed")
        return {"documents": context, "steps": current_steps}

    def node_generate_answer(self, state: GraphState) -> Dict[str, Any]:
        logger.info("=== LangGraph Execution Block: Generative Synthesis Assembly ===")
        question = state["question"]
        chatbot_id = state["chatbot_id"]
        documents = state.get("documents", "")
        datasource = state.get("datasource", "direct_answer")
        retry_count = state.get("retry_count", 0)
        
        current_steps = state.get("steps", [])
        current_steps.append("final_synthesis_completed")
        
        bot_config = get_bot(chatbot_id)
        if bot_config and bot_config.system_prompt:
            custom_instructions = bot_config.system_prompt
        else:
            custom_instructions = "You are a dedicated AI Concierge for this organization."
            
        strict_guardrail = ""
        if retry_count > 0:
            strict_guardrail = (
                "\n\n[STRICT WARNING]: Previous attempt failed verification. "
                "Do NOT include any outside facts, personal details, or assumptions. "
                "Rely ONLY on the context below."
            )

        formatting_rules = (
            "\n\nFORMATTING GUIDELINES:\n"
            "- Start with a direct 1-2 sentence overview/summary.\n"
            "- Present details and key points using clean bullet points.\n"
            "- Format points with a bold title followed by a colon (e.g., '* **Aspect Name:** Description.').\n"
            "- DO NOT use markdown tables."
        )
            
        # Out-of-scope or conversational path
        if datasource == "direct_answer" or not documents:
            prompt_text = (
                f"{custom_instructions}\n\n"
                "STRICT DOMAIN POLICY:\n"
                "- For standard greetings (e.g., 'hi', 'hello'), respond warmly and state how you can help with the concierge services.\n"
                "- For any out-of-scope requests (e.g., coding, writing code, solving math problems, general trivia, or outside topics), "
                "strictly refuse by stating: 'I am the AI Concierge for this service, and I can only assist with inquiries related to our knowledge base and services. I cannot answer this request.'\n"
                "- Do NOT write code, solve general puzzles, or answer unrelated questions.\n\n"
                f"User Question: {question}"
            )
        else:
            prompt_text = (
                f"{custom_instructions}{strict_guardrail}{formatting_rules}\n\n"
                f"Chat History:\n{state.get('chat_history', [])}\n\n"
                "Synthesize a structured, accurate response relying strictly on the provided Context Material. "
                "If the context does not contain the answer, politely state that you do not have that information.\n\n"
                f"Context Material:\n{documents}\n\n"
                f"User Question: {question}"
            )

        try:
            response = self.generation_llm.invoke(prompt_text)
            return {"generation": response.content, "steps": current_steps}
        except Exception as e:
            logger.error(f"Generation synthesis block failed: {str(e)}")
            return {"generation": "I encountered an issue processing that answer. Please try again.", "steps": current_steps}

    @staticmethod
    def decide_next_hop(state: GraphState) -> str:
        return state["datasource"]