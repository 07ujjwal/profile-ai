from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from retriever import retrieve_relevant_context, load_kb, get_query_embedding  # Import the function
import logging
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

# Initialize FastAPI app
app = FastAPI()

origins = [
    "http://localhost:5173",  # React frontend URL
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Cache the knowledge base to avoid reloading for every request
kb_cache = None

# Load the knowledge base once at startup
def load_kb_once():
    global kb_cache
    if kb_cache is None:
        logger.info("Loading knowledge base...")
        kb_cache = load_kb("kb.json")
        if not kb_cache:
            logger.error("Failed to load the knowledge base")
            raise HTTPException(status_code=500, detail="Failed to load the knowledge base")
    return kb_cache

class Query(BaseModel):
    question: str

@app.post("/query")
async def ask(query: Query):
    # Load the knowledge base only once
    kb = load_kb_once()

    try:
        # Get the query embedding
        query_emb = np.array(get_query_embedding(query.question)).reshape(1, -1)

        # Get all document embeddings from the knowledge base
        doc_embeddings = np.array([doc['embedding'] for doc in kb])

        # Perform cosine similarity search
        similarities = cosine_similarity(query_emb, doc_embeddings)
        
        # Find the index of the most similar document
        most_similar_index = similarities.argmax()

        # Retrieve the most relevant document
        relevant_doc = kb[most_similar_index]
        
        # Return the answer with the relevant document URL and content
        return {"answer": relevant_doc['content'], "url": relevant_doc['url']}
    
    except Exception as e:
        logger.error(f"Error during query processing: {str(e)}")
        raise HTTPException(status_code=500, detail="An error occurred while processing the query")
