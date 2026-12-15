from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
import json
from transformers import AutoTokenizer, AutoModel
import torch

# Initialize Hugging Face model and tokenizer
model_name = "sentence-transformers/all-MiniLM-L6-v2"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModel.from_pretrained(model_name)

def load_kb(file_path="kb.json"):
    """
    Loads the knowledge base (kb) from a JSON file.
    """
    with open(file_path, "r") as file:
        kb = json.load(file)
    return kb

def get_query_embedding(query):
    """
    Generates the embedding for the query using a pre-trained Hugging Face model.
    """
    inputs = tokenizer(query, return_tensors="pt", padding=True, truncation=True)
    with torch.no_grad():
        embedding = model(**inputs).last_hidden_state.mean(dim=1)
    return embedding.squeeze().tolist()

def find_similar_documents(query_emb, kb, top_k=5):
    """
    Finds the most similar documents from the knowledge base to the query embedding.
    """
    doc_embeddings = np.array([doc['embedding'] for doc in kb])
    similarities = cosine_similarity(query_emb.reshape(1, -1), doc_embeddings)
    relevant_indices = similarities.argsort()[0][-top_k:][::-1]
    relevant_docs = [kb[i] for i in relevant_indices]
    return relevant_docs

def retrieve_relevant_context(query, kb):
    """
    Retrieves the most relevant context (documents) based on the query.
    """
    query_emb = np.array(get_query_embedding(query)).reshape(1, -1)
    relevant = find_similar_documents(query_emb, kb)
    return relevant
