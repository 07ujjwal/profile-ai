
from backend.app.rag.indexing.vector_store import get_vector_store


def retrieve_documents(query: str):
    vector_store = get_vector_store()

    results = vector_store.similarity_search_with_relevance_scores(
        query,
        k=4
    )

    print("\n========== RETRIEVAL RESULTS ==========")
    print(f"User query: {query}")
    print(f"Documents retrieved: {len(results)}")

    for index, (document, score) in enumerate(results, start=1):
        print(f"\n----- Result {index} -----")
        print(f"Relevance Score: {score:.4f}")
        print(f"Source: {document.metadata.get('file_path')}")
        print(f"Category: {document.metadata.get('category')}")

        print("\nContent:")
        print(document.page_content)

    return [document for document, score in results]


def main():
    query = input("\nEnter your question about the portfolio: ")
    retrieve_documents(query)


if __name__ == "__main__":
    main()
