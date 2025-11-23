# kb_processor.py - Process Knowledge Base Files and Build Vector Database

import os
import re
import json
import hashlib
from typing import List, Dict
from dataclasses import dataclass

# Required libraries
import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer

@dataclass
class KBDocument:
    id: str
    topic: str
    content: str
    source: str
    chunk_id: int
    metadata: Dict

class KnowledgeBaseProcessor:
    def __init__(self, kb_directory: str = "./knowledge_base"):
        self.kb_directory = kb_directory
        self.embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

        # Initialize Chroma DB
        self.chroma_client = chromadb.Client(
            Settings(
                chroma_db_impl="duckdb+parquet",
                persist_directory="./chroma_db"
            )
        )

        # Defined mapping for documents
        self.kb_files = {
            "01_phishing_guidance_ncsc.txt": ("Phishing & Smishing", "NCSC"),
            "02_smishing_and_vishing_ncsc.txt": ("Phishing & Smishing", "NCSC"),
            "03_ransomware_guidance_ncsc.txt": ("Ransomware", "NCSC"),
            "04_password_best_practice_ncsc.txt": ("Password Security", "NCSC"),
            "05_mfa_best_practice_cisa.txt": ("Multi-Factor Authentication", "CISA"),
            "06_data_breach_reporting_ico.txt": ("Data Breach Reporting", "ICO"),
            "07_gdpr_security_outcomes_ncsc.txt": ("GDPR Security Outcomes", "NCSC + ICO"),
            "08_data_minimisation_and_accountability_ico.txt": ("Data Minimisation & Accountability", "ICO"),
            "09_shadow_it_risks_enisa.txt": ("Shadow IT", "ENISA"),
            "10_zero_trust_architecture_nist.txt": ("Zero Trust Architecture", "NIST SP 800-207")
        }

    def chunk_text(self, text: str, chunk_size=500, overlap=100) -> List[str]:
        words = text.split()
        chunks = []

        for i in range(0, len(words), chunk_size - overlap):
            chunk = " ".join(words[i:i+chunk_size])
            if len(chunk.strip()) > 50:
                chunks.append(chunk)

        return chunks

    def extract_key_points(self, text: str) -> str:
        patterns = [
            r"[-\u2022]\s+([^\n]+)",  # list bullets (dash or bullet)
            r"\d+\.\s+([^\n]+)",
        ]

        key_points = []
        for pattern in patterns:
            key_points.extend(re.findall(pattern, text, re.MULTILINE))

        if not key_points:
            return ""

        # Convert list to single string
        return " | ".join(key_points[:10])

    def process_kb_file(self, filename: str) -> List[KBDocument]:
        filepath = os.path.join(self.kb_directory, filename)

        if not os.path.exists(filepath):
            print(f"File missing: {filepath}")
            return []

        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()

        topic, source = self.kb_files.get(filename, ("General", "Unknown"))
        chunks = self.chunk_text(content)
        key_points = self.extract_key_points(content)

        documents = []
        for idx, chunk in enumerate(chunks):
            doc_id = hashlib.md5(f"{filename}_{idx}".encode()).hexdigest()

            metadata = {
                "filename": filename,
                "topic": topic,
                "source": source,
                "chunk_index": idx,
                "total_chunks": len(chunks),
                "key_points": key_points   # now a string, not a list
            }

            documents.append(
                KBDocument(
                    id=doc_id,
                    topic=topic,
                    content=chunk,
                    source=source,
                    chunk_id=idx,
                    metadata=metadata
                )
            )

        return documents

    def build_vector_database(self, collection_name: str = "cybersec_kb"):
        try:
            self.chroma_client.delete_collection(collection_name)
        except:
            pass

        collection = self.chroma_client.create_collection(
            name=collection_name,
            metadata={"description": "Cybersecurity Knowledge Base"}
        )

        all_docs = []

        for filename in self.kb_files.keys():
            print(f"Processing: {filename}")
            all_docs.extend(self.process_kb_file(filename))

        print(f"\nTotal documents to embed: {len(all_docs)}\n")

        if not all_docs:
            print("No documents found. Check folder paths.")
            return None

        ids = [doc.id for doc in all_docs]
        contents = [doc.content for doc in all_docs]
        metadatas = [doc.metadata for doc in all_docs]

        print("Generating embeddings...")
        embeddings = self.embedding_model.encode(contents, show_progress_bar=True)

        batch_size = 100
        for i in range(0, len(ids), batch_size):
            collection.add(
                ids=ids[i:i+batch_size],
                embeddings=embeddings[i:i+batch_size].tolist(),
                documents=contents[i:i+batch_size],
                metadatas=metadatas[i:i+batch_size]
            )
            print(f"Added batch {i//batch_size + 1}")

        print(f"Vector DB created with {len(all_docs)} documents.")


if __name__ == "__main__":
    processor = KnowledgeBaseProcessor()
    processor.build_vector_database()
    print("Knowledge base processing complete.")