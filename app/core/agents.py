from typing import List, Dict
from pydantic import BaseModel, Field
from langchain_core.prompts import ChatPromptTemplate
from app.core.llm_router import llm_router
from app.logger import setup_logger

logger = setup_logger("core.agents")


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


class AgentManager:
    """
    Orchestrates autonomous LangGraph agents (Rewriter, Router, Grader, Compressor, Hallucination Grader)
    using the cascading multi-key LLMRouter so chat never stalls on token limits.
    """

    def __init__(self):
        self.rewrite_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are a Search Optimization Engine. Rewrite the latest user query "
                "into a standalone, keyword-rich search query.\n"
                "- Read the chat history to resolve pronouns (e.g., replace 'he' or 'it' with the actual entity name).\n"
                "- Remove conversational filler.\n"
                "- If the query is already clear and standalone, keep it as-is."
            )),
            ("human", "Chat History:\n{chat_history}\n\nLatest Query: {question}"),
        ])

        self.router_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are the Supervisor Router for a domain-specific knowledge assistant.\n"
                "Route the user's query to the most appropriate handler:\n\n"
                "- Choose 'vector': Specific questions, facts, policies, features, architecture, or information relating to the organization/knowledge base.\n"
                "- Choose 'graph': Multi-hop questions, hierarchies, or explicit relational queries between entities.\n"
                "- Choose 'web': ONLY if explicitly instructed by the user to search the live web.\n"
                "- Choose 'direct_answer': Conversational greetings, general coding/programming, math, general trivia, or requests unrelated to the organization's domain."
            )),
            ("human", "Question: {question}"),
        ])

        self.relevance_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are a Relevance Grader. Determine if the retrieved document has ANY connection to the user's question.\n"
                "- If the document mentions the entity, product, policy, or topic asked about, grade it 'yes'.\n"
                "- Grade 'no' ONLY if the document is completely unrelated to the question."
            )),
            ("human", "Retrieved Document Data:\n\n{document}\n\nUser Question: {question}"),
        ])

        self.compressor_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are an Extractive Context Compressor. Read the provided documents and extract "
                "the exact facts and data points that help answer the user's query.\n"
                "- Remove redundant information and irrelevant paragraphs.\n"
                "- Output a dense, bulleted summary of the facts.\n"
                "- Do NOT hallucinate. If a fact isn't in the text, do not extract it.\n\n"
                "CRITICAL FORMATTING RULES:\n"
                "* NEVER use markdown tables.\n"
                "* Present all points as a clean bulleted list with bolded keys (e.g., '* **Concept Name:** Explanation.')."
            )),
            ("human", "User Query: {question}\n\nRetrieved Documents:\n{documents}"),
        ])

        # Fixed: generic multi-tenant hallucination prompt (no longer hardcoded to resumes)
        self.hallucination_prompt = ChatPromptTemplate.from_messages([
            ("system", (
                "You are a fair Hallucination Grader for a multi-tenant RAG assistant.\n"
                "Evaluate whether the Assistant's Answer is reasonably supported by the Provided Documents.\n"
                "- If the answer accurately reflects the facts, policies, features, or entities in the documents, score 'yes'.\n"
                "- Reasonable summarization, formatting, or politely stating that specific details are unavailable is NOT a hallucination. Score 'yes'.\n"
                "- Score 'no' ONLY if the answer invents facts, figures, entities, or claims that contradict or are absent from the provided documents."
            )),
            ("human", "Provided Documents:\n{documents}\n\nAssistant's Answer:\n{generation}"),
        ])

    def rewrite_query(self, question: str, chat_history: List[Dict[str, str]] = None) -> str:
        logger.info(f"Optimizing raw user query: '{question}'")
        try:
            result = llm_router.invoke_structured(
                workload="routing",
                prompt=self.rewrite_prompt,
                variables={"question": question, "chat_history": chat_history or []},
                schema=RewrittenQuery,
                temperature=0.0,
            )
            logger.info(f"Query rewritten to: '{result.optimized_query}'")
            return result.optimized_query
        except Exception as e:
            logger.error(f"Query rewriting failed: {str(e)}. Defaulting to original.")
            return question

    def route_question(self, question: str) -> RouteDecision:
        logger.info(f"Supervisor evaluating routing strategy for question: '{question}'")
        try:
            decision = llm_router.invoke_structured(
                workload="routing",
                prompt=self.router_prompt,
                variables={"question": question},
                schema=RouteDecision,
                temperature=0.0,
            )
            logger.info(f"Supervisor routed to: {decision.datasource} | Reason: {decision.reasoning}")
            return decision
        except Exception as e:
            logger.error(f"Routing failure: {str(e)}. Defaulting to vector search safety net.")
            return RouteDecision(datasource="vector", reasoning="Fallback due to routing error.")

    def grade_document_relevance(self, question: str, document: str) -> GradeDecision:
        try:
            decision = llm_router.invoke_structured(
                workload="routing",
                prompt=self.relevance_prompt,
                variables={"question": question, "document": document},
                schema=GradeDecision,
                temperature=0.0,
            )
            logger.info(f"Grader scored document relevance: {decision.score} | Reason: {decision.reasoning}")
            return decision
        except Exception as e:
            logger.error(f"Relevance grading failed: {str(e)}")
            return GradeDecision(score="yes", reasoning="Fallback to 'yes' due to API error.")

    def compress_context(self, question: str, documents: str) -> str:
        if not documents or "No relevant" in documents or "Error" in documents:
            return documents

        logger.info("Compressing retrieved context to eliminate noise.")
        try:
            result = llm_router.invoke_structured(
                workload="routing",
                prompt=self.compressor_prompt,
                variables={"question": question, "documents": documents},
                schema=CompressedContext,
                temperature=0.0,
            )
            logger.info("Context compression successful.")
            return result.extracted_facts
        except Exception as e:
            logger.error(f"Context compression failed: {str(e)}. Bypassing compression.")
            return documents

    def grade_hallucination(self, generation: str, documents: str) -> str:
        if not documents:
            return "yes"

        logger.info("Executing Self-RAG Hallucination Check...")
        try:
            result = llm_router.invoke_structured(
                workload="routing",
                prompt=self.hallucination_prompt,
                variables={"generation": generation, "documents": documents},
                schema=HallucinationGrade,
                temperature=0.0,
            )
            logger.info(f"Hallucination Grade: {result.score} | Reason: {result.reasoning}")
            return result.score.strip().lower()
        except Exception as e:
            logger.error(f"Hallucination grading failed: {str(e)}")
            return "yes"