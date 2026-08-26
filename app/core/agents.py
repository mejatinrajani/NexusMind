from pydantic import BaseModel, Field
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from typing import List, Dict
from app.config import settings
from app.logger import setup_logger

logger = setup_logger("core.agents")

# --- Structured Output Pydantic Schemas ---

class RouteDecision(BaseModel):
    """Schema forcing the LLM to output a strict routing decision."""
    datasource: str = Field(
        description="The chosen data source to answer the question. Must be one of: 'vector', 'graph', 'web', 'direct_answer'"
    )
    reasoning: str = Field(description="Brief explanation of why this source was chosen.")

class GradeDecision(BaseModel):
    """Schema forcing the LLM to output a strict binary grade."""
    score: str = Field(description="A binary score 'yes' or 'no'.")
    reasoning: str = Field(description="Brief explanation for why this score was given.")

class RewrittenQuery(BaseModel):
    """Schema forcing the LLM to output a clean, optimized search string."""
    optimized_query: str = Field(description="The cleaned, keyword-rich search query.")

class CompressedContext(BaseModel):
    """Schema forcing the LLM to extract only the raw facts."""
    extracted_facts: str = Field(description="The heavily compressed, extracted facts and sentences relevant to the query.")

class HallucinationGrade(BaseModel):
    """Schema forcing the LLM to verify if its own answer is hallucinated."""
    score: str = Field(description="'yes' if the answer is strictly based on the documents. 'no' if it contains hallucinations or unverified facts.")
    reasoning: str = Field(description="Explanation of the grading decision.")


# --- Autonomous Multi-Agent Manager ---

class AgentManager:
    """
    Initializes and orchestrates the autonomous LLM agents (Router, Grader, Rewriter, Compressor, and Hallucination Grader)
    using fast, structured outputs for deterministic LangGraph control flow.
    """
    def __init__(self):
        # 🔑 Key 1: Fast, deterministic decisions for routing, rewriting, and grading
        self.routing_llm = ChatGroq(
            temperature=0.0, 
            groq_api_key=settings.GROQ_API_KEY,
            model_name=settings.ROUTING_LLM
        )
        
        # 🔑 Key 2: Dedicated secondary key for the Hallucination Grader loop to prevent 429 rate limits
        self.hallucination_llm = ChatGroq(
            temperature=0.0,
            groq_api_key=settings.GROQ_API_KEY_2, # <--- Uses Key 2 here
            model_name=settings.ROUTING_LLM
        )
        
        # Bind the LLMs to the Pydantic schemas to guarantee JSON-structured output
        self.router = self.routing_llm.with_structured_output(RouteDecision)
        self.grader = self.routing_llm.with_structured_output(GradeDecision)
        self.rewriter = self.routing_llm.with_structured_output(RewrittenQuery)
        self.compressor = self.routing_llm.with_structured_output(CompressedContext)
        
        # Bind the hallucination grader to Key 2's LLM instance
        self.hallucination_grader = self.hallucination_llm.with_structured_output(HallucinationGrade)

        # --- System Prompts ---
        self.rewrite_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are a Search Optimization Engine. Your goal is to rewrite the latest user query "
                "into a standalone, keyword-rich search query.\n"
                "- Read the chat history to resolve pronouns (e.g., replace 'he' or 'it' with the actual entity name).\n"
                "- Remove conversational filler.\n"
                "- If the query is already perfect, just output it."
            )),
            ("human", "Chat History:\n{chat_history}\n\nLatest Query: {question}")
        ])
        self.router_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are the Supervisor Router for a domain-specific knowledge assistant.\n"
                "Your job is to route the user's query to the most appropriate handler:\n\n"
                "- Choose 'vector': Specific questions, facts, policies, amenities, or information relating to the organization/knowledge base.\n"
                "- Choose 'graph': Multi-hop questions, hierarchies, or relational queries.\n"
                "- Choose 'web': ONLY if explicitly instructed by the user to search the live web.\n"
                "- Choose 'direct_answer': Conversational greetings, general coding/programming, math, general trivia, or any request unrelated to the organization's domain."
            )),
            ("human", "Question: {question}")
        ])
        self.relevance_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are a Relevance Grader. Your ONLY job is to determine if the retrieved document has ANY connection to the user's question.\n"
                "- If the document contains the name of the person, company, or topic asked about, grade it 'yes'.\n"
                "- It does NOT need to answer the question perfectly, it just needs to be on topic.\n"
                "- Grade 'no' ONLY if the document is completely unrelated to the question."
            )),
            ("human", "Retrieved Document Data: \n\n{document}\n\nUser Question: {question}")
        ])

        self.compressor_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are an Extractive Context Compressor. Your only job is to read the provided documents and extract "
                "the exact sentences, facts, or data points that help answer the user's query.\n"
                "- Remove all redundant information, conversational filler, and irrelevant paragraphs.\n"
                "- Output a dense, bulleted summary of the facts.\n"
                "- Do NOT hallucinate. If a fact isn't in the text, do not extract it.\n\n"
                "CRITICAL FORMATTING RULES:\n"
                "* NEVER use markdown tables.\n"
                "* Present all features, relationships, and comparisons as a clean, bulleted list.\n"
                "* Format each point by bolding the key concept, followed by a colon and the explanation. (e.g., '* **Concept Name:** Explanation text.')"
            )),
            ("human", "User Query: {question}\n\nRetrieved Documents:\n{documents}")
        ])

        self.hallucination_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are a fair Hallucination Grader for a professional resume RAG assistant.\n"
                "Evaluate whether the Assistant's Answer is reasonably supported by the Provided Documents.\n"
                "- If the answer directly reflects the skills, education, or projects mentioned in the documents, score 'yes'.\n"
                "- Minor formatting, synthesis, or referencing the person's name found in the context metadata/text is NOT a hallucination. Score 'yes'.\n"
                "- Score 'no' ONLY if the answer completely invents major jobs, companies, or fake technical stacks entirely absent from the text."
            )),
            ("human", "Provided Documents:\n{documents}\n\nAssistant's Answer:\n{generation}")
        ])

    # 1. Add chat_history to the arguments
    def rewrite_query(self, question: str, chat_history: List[Dict[str, str]] = None) -> str:
        """Strips conversational noise and optimizes the query for database retrieval."""
        logger.info(f"Optimizing raw user query: '{question}'")
        try:
            chain = self.rewrite_prompt | self.rewriter
            
            # 2. Pass it into the chain invocation
            result = chain.invoke({
                "question": question, 
                "chat_history": chat_history or []
            })
            
            logger.info(f"Query rewritten to: '{result.optimized_query}'")
            return result.optimized_query
        except Exception as e:
            logger.error(f"Query rewriting failed: {str(e)}. Defaulting to original.")
            return question

    def route_question(self, question: str) -> RouteDecision:
        """Determines which tool pipeline to execute based on the user's query."""
        logger.info(f"Supervisor evaluating routing strategy for question: '{question}'")
        try:
            chain = self.router_prompt | self.router
            decision = chain.invoke({"question": question})
            logger.info(f"Supervisor routed to: {decision.datasource} | Reason: {decision.reasoning}")
            return decision
        except Exception as e:
            logger.error(f"Routing failure: {str(e)}. Defaulting to vector search safety net.")
            return RouteDecision(datasource="vector", reasoning="Fallback due to parsing error.")

    def grade_document_relevance(self, question: str, document: str) -> GradeDecision:
        """Grades if a retrieved chunk or graph relationship is actually relevant."""
        try:
            chain = self.relevance_prompt | self.grader
            decision = chain.invoke({"question": question, "document": document})
            logger.info(f"Grader scored document relevance: {decision.score} | Reason: {decision.reasoning}")
            return decision
        except Exception as e:
            logger.error(f"Relevance grading API failure: {str(e)}")
            return GradeDecision(score="yes", reasoning="Fallback to 'yes' due to API error.")

    def compress_context(self, question: str, documents: str) -> str:
        """Trims redundant text and extracts only the vital facts for the generator."""
        if not documents or "No relevant" in documents or "Error" in documents:
            return documents
            
        logger.info("Compressing retrieved context to eliminate noise.")
        try:
            chain = self.compressor_prompt | self.compressor
            result = chain.invoke({"question": question, "documents": documents})
            logger.info("Context compression successful.")
            return result.extracted_facts
        except Exception as e:
            logger.error(f"Context compression failed: {str(e)}. Bypassing compression.")
            return documents

    def grade_hallucination(self, generation: str, documents: str) -> str:
        """Evaluates the final generated answer for hallucinations."""
        if not documents:
            return "yes" # Bypass if it was a direct conversational answer
            
        logger.info("Executing Self-RAG Hallucination Check...")
        try:
            chain = self.hallucination_prompt | self.hallucination_grader
            result = chain.invoke({"generation": generation, "documents": documents})
            logger.info(f"Hallucination Grade: {result.score} | Reason: {result.reasoning}")
            return result.score
        except Exception as e:
            logger.error(f"Hallucination grading failed: {str(e)}")
            return "yes" # Failsafe: accept answer if grader crashes