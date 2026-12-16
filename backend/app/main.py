
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.api.chat import router as chat_router
from app.core.config import settings
from app.rag.ingestion.github.repository_loader import (
    GitHubRepositoryLoader,
)
from app.rag.ingestion.loader import KnowledgeBaseLoader
from app.rag.processing.splitter import split_documents
from app.rag.indexing.vector_store import get_vector_store
from app.services.chat_service import initialize_database
from app.api.contact import router as contact_router

from app.api.health import router as health_router
from app.api.projects import router as projects_router
from app.api.skills import router as skills_router
from app.api.experience import router as experience_router
from app.api.education import router as education_router
from app.api.certifications import router as certifications_router


# --------------------------------------------------
# Application Lifespan
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Initialize application resources during startup.
    """

    # Initialize SQLite database
    initialize_database()

    yield

    # Shutdown cleanup can be added here if required.


# --------------------------------------------------
# FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="Profile AI",
    description="Portfolio RAG API",
    version="1.0.0",
    lifespan=lifespan,
)


# --------------------------------------------------
# CORS Configuration
# --------------------------------------------------

allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Root and Health Check Endpoints
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "Welcome to Profile AI",
        "status": "running",
    }


app.include_router(health_router)

# @app.get("/health")
# def health_check():
#     return {
#         "status": "healthy",
#     }


# --------------------------------------------------
# GitHub Repository Ingestion
# Fetches repositories and stores raw files locally
# --------------------------------------------------

@app.post("/api/github/ingest")
def github_ingest():
    try:
        loader = GitHubRepositoryLoader()

        documents = loader.load()

        repositories = sorted(
            {
                document.metadata["repository"]
                for document in documents
            }
        )

        return {
            "status": "success",
            "documents_loaded": len(documents),
            "repositories": repositories,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


# --------------------------------------------------
# Knowledge Base Ingestion
# Loads JSON and locally stored GitHub files,
# splits documents, generates embeddings,
# and stores vectors in ChromaDB.
# --------------------------------------------------

@app.post("/api/knowledge-base/ingest")
def knowledge_base_ingest():
    try:
        # Step 1: Load documents
        loader = KnowledgeBaseLoader()

        documents = loader.load_knowledge_base()

        if not documents:
            raise HTTPException(
                status_code=400,
                detail="No documents found in knowledge base.",
            )

        # Step 2: Split documents into chunks
        chunks = split_documents(documents)

        if not chunks:
            raise HTTPException(
                status_code=400,
                detail="No chunks generated.",
            )

        # Step 3: Initialize a fresh ChromaDB collection
        vector_store = get_vector_store(
            recreate=True,
        )

        # Step 4: Generate embeddings and store vectors
        batch_size = 100

        for start in range(0, len(chunks), batch_size):
            batch = chunks[start:start + batch_size]

            vector_store.add_documents(
                documents=batch,
            )

        # Step 5: Return ingestion summary
        return {
            "status": "success",
            "documents_loaded": len(documents),
            "chunks_generated": len(chunks),
            "vectors_stored": vector_store._collection.count(),
            "message": (
                "Ingestion, embedding, and storage completed."
            ),
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


# --------------------------------------------------
# Chat API Router
# --------------------------------------------------

app.include_router(chat_router)

app.include_router(contact_router)

app.include_router(projects_router)

app.include_router(skills_router)

app.include_router(experience_router)

app.include_router(education_router)

app.include_router(certifications_router)