"""RAG answer generation service."""

from langchain_core.output_parsers import StrOutputParser

from app.core.config import settings
from app.rag.processing.context import (
    format_documents,
    format_history,
)

from app.rag.generation.llm import model
from app.rag.generation.prompts import PROMPT
from app.rag.retrieval.retriever import retrieve_documents


# --------------------------------------------------
# Generation Chain
# --------------------------------------------------

generation_chain = (
    PROMPT
    | model
    | StrOutputParser()
)


# --------------------------------------------------
# Default Response
# --------------------------------------------------

NO_CONTEXT_ANSWER = (
    f"I couldn't find enough information in "
    f"{settings.PORTFOLIO_OWNER_NAME}'s portfolio to answer that accurately. "
    "You could "
    "try asking about a documented project, skill, "
    "or experience."
)


# --------------------------------------------------
# Answer Generation
# --------------------------------------------------

def generate_answer(
    query: str,
    history: list[dict] | None = None,
) -> str:
    """
    Retrieve relevant portfolio documents and generate
    a natural, context-aware answer using the LLM.
    """

    # Step 1: Retrieve relevant documents
    documents = retrieve_documents(query, history=history)

    # Step 2: Format retrieved context
    context = format_documents(documents)

    if not context.strip():
        return NO_CONTEXT_ANSWER

    # Step 3: Format conversation history
    history_messages = format_history(history)

    # Step 4: Generate answer using LLM
    answer = generation_chain.invoke(
        {
            "history": history_messages,
            "context": context,
            "question": query.strip(),
        }
    )

    answer = answer.strip()
    if not answer:
        raise RuntimeError("The language model returned an empty answer.")

    return answer