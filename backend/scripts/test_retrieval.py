
from backend.app.rag.retrieval.retriever import (
    retrieve_documents as retrieve_portfolio_documents,
)


def retrieve_documents(query: str):
    documents = retrieve_portfolio_documents(query)

    print("\n========== RETRIEVAL RESULTS ==========")
    print(f"Documents retrieved: {len(documents)}")

    for index, document in enumerate(documents, start=1):
        print(f"\n----- Result {index} -----")
        print(f"Source: {document.metadata.get('file_path')}")
        print(f"Category: {document.metadata.get('category')}")

        print("\nContent:")
        print(document.page_content)

    return documents


def main():
    query = input("\nEnter your question about the portfolio: ")
    retrieve_documents(query)


if __name__ == "__main__":
    main()
