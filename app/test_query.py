from chromadb.config import Settings
import chromadb

# Initialise Chroma client
client = chromadb.Client(Settings(
    chroma_db_impl="duckdb+parquet",
    persist_directory="./chroma_db"
))

# Load the stored collection
collection = client.get_collection("cybersec_kb")

# Sample query
question = "How do I detect phishing emails?"

results = collection.query(
    query_texts=[question],
    n_results=3
)

print(f"\nQUERY: {question}")
print("\nRESULTS:\n")

for i in range(3):
    print(f"Result {i+1}:")
    print("ID:", results["ids"][0][i])
    print("Document:", results["documents"][0][i][:300], "...")
    print("Metadata:", results["metadatas"][0][i])
    print("------")
