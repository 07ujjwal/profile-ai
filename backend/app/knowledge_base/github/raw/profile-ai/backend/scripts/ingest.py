
from backend.app.rag.ingestion.loader import KnowledgeBaseLoader
from backend.app.rag.processing.splitter import split_documents
from backend.app.rag.indexing.vector_store import get_vector_store

from backend.app.rag.ingestion.github.repository_loader import (
    GitHubRepositoryLoader,
)


# --------------------------------------------------
# GitHub-only ingestion
# --------------------------------------------------

def github_ingestion():

    print("=" * 60)
    print("PROFILE AI - GITHUB INGESTION")
    print("=" * 60)

    loader = GitHubRepositoryLoader()

    documents = loader.load()

    print("\nIngestion Summary")
    print("-" * 60)

    print(f"Total documents: {len(documents)}")

    for index, document in enumerate(
        documents,
        start=1,
    ):

        print(f"\nDocument {index}")

        print(
            "Repository:",
            document.metadata.get("repository"),
        )

        print(
            "Language:",
            document.metadata.get("language"),
        )

        print(
            "Source URL:",
            document.metadata.get("url"),
        )

        print(
            "Content length:",
            len(document.page_content),
        )

    print("\nGitHub ingestion completed!")


# --------------------------------------------------
# Unified ingestion pipeline
# Personal JSON + Education + Experience
# Projects + Skills + GitHub source code
# then embedding and storing at vector store
# --------------------------------------------------

def ingestion_pipeline():

    print("=" * 60)
    print("PROFILE AI - RAG INGESTION PIPELINE")
    print("=" * 60)

    # STEP 1: Load documents
    print("\n========== STEP 1: DATA INGESTION ==========")

    loader = KnowledgeBaseLoader()

    documents = loader.load_knowledge_base()

    print(f"\nTotal documents loaded: {len(documents)}")

    if not documents:

        print("No documents found. Ingestion stopped.")

        return

    # STEP 2: Chunk documents
    print("\n========== STEP 2: CHUNKING ==========")

    chunks = split_documents(documents)

    print(f"Total chunks generated: {len(chunks)}")

    if not chunks:

        print("No chunks generated. Ingestion stopped.")

        return

    # STEP 3: Initialize vector store
    print("\n========== STEP 3: CHROMADB INITIALIZATION ==========")

    vector_store = get_vector_store(recreate=True)

    # STEP 4: Generate embeddings and save
    print("\n========== STEP 4: EMBEDDING AND STORAGE ==========")

    batch_size = 100

    total_chunks = len(chunks)

    for start in range(0, total_chunks, batch_size):

        batch = chunks[start:start + batch_size]

        vector_store.add_documents(
            documents=batch
        )

        processed = min(
            start + batch_size,
            total_chunks,
        )

        print(
            f"Processed {processed}/{total_chunks} chunks"
        )

    # STEP 5: Summary
    print("\n========== STEP 5: SUMMARY ==========")

    collection = vector_store._collection

    print(
        f"Total documents loaded: {len(documents)}"
    )

    print(
        f"Total chunks generated: {len(chunks)}"
    )

    print(
        f"Total vectors stored: {collection.count()}"
    )

    print("\nRAG ingestion completed successfully!")




# --------------------------------------------------
# Main execution
# --------------------------------------------------

def main():

    # Uncomment this if you want GitHub-only ingestion
    # github_ingestion()

    # Default: Unified ingestion and chunking
    ingestion_pipeline()


if __name__ == "__main__":
    main()
