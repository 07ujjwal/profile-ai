from transformers import AutoTokenizer, AutoModel
import torch
import json
from tqdm import tqdm

# Initialize Hugging Face model and tokenizer
model_name = "sentence-transformers/all-MiniLM-L6-v2"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModel.from_pretrained(model_name)

def embed_and_store(docs, output_path="kb.json"):
    kb = []
    
    for doc in tqdm(docs):
        try:
            # Tokenize and generate embeddings
            inputs = tokenizer(doc["content"][:2000], return_tensors="pt", padding=True, truncation=True)
            with torch.no_grad():
                embeddings = model(**inputs).last_hidden_state.mean(dim=1)  # Taking the mean of token embeddings

            # Convert embeddings to list for storing
            embedding_list = embeddings.squeeze().tolist()

            kb.append({
                "url": doc["url"],
                "content": doc["content"],
                "embedding": embedding_list
            })
        except Exception as e:
            print(f"Embedding error on {doc['url']}: {e}")

    # Save embeddings to JSON file
    with open(output_path, "w") as f:
        json.dump(kb, f)

    print(f"Embedding completed and saved to {output_path}")
