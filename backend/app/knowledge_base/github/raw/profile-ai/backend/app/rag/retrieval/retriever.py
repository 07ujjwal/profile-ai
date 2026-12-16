
from app.rag.indexing.vector_store import get_vector_store


def get_retriever():
    """
    Create a retriever from the existing vector store.
    """

    vector_store = get_vector_store()

    return vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={
            "k": 8,
        },
    )


def retrieve_documents(query: str):
    """
    Retrieve relevant documents and display debug information.
    """

    retriever = get_retriever()

    documents = retriever.invoke(query)

    print("\n========== RETRIEVAL RESULTS ==========")
    print(f"User query: {query}")
    print(f"Documents retrieved: {len(documents)}")

    for index, document in enumerate(documents, start=1):
        content = document.page_content.strip()

        print(f"\n----- Result {index} -----")
        print(f"Content length: {len(content)}")
        print(f"Content: {content!r}")
        print(f"Metadata: {document.metadata}")

    print("\n======================================")

    return documents
