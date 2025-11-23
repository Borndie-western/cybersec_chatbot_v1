# rag_retriever.py - RAG-based Retrieval System
"""
Retrieval-Augmented Generation system for cybersecurity chatbot.
Uses Chroma vector database for semantic search and retrieval.
"""

import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Tuple, Optional
from dataclasses import dataclass
import re

@dataclass
class RetrievalResult:
    """Structured retrieval result"""
    answer: str
    sources: List[str]
    topic: str
    confidence: float
    documents: List[Dict]
    response_time: float

class RAGRetriever:
    """RAG system for retrieving relevant information from KB"""
    
    def __init__(self, collection_name: str = "cybersec_kb"):
        # Initialize embedding model
        self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
        self.collection = None
        self.init_error: Optional[str] = None
        
        # Initialize Chroma client
        self.chroma_client = chromadb.Client(Settings(
            chroma_db_impl="duckdb+parquet",
            persist_directory="./chroma_db"
        ))
        
        try:
            self.collection = self.chroma_client.get_collection(collection_name)
            print(f"Loaded collection: {collection_name}")
        except Exception as e:
            self.init_error = str(e)
            print(f"Error loading collection: {e}")
            print("Run kb_processor.py first to build the vector database")
    
    def retrieve(self, query: str, top_k: int = 3, min_confidence: float = 0.5) -> RetrievalResult:
        """
        Retrieve relevant documents from knowledge base
        
        Args:
            query: User's question
            top_k: Number of documents to retrieve
            min_confidence: Minimum confidence threshold
            
        Returns:
            RetrievalResult with answer, sources, and metadata
        """
        import time
        start_time = time.time()
        
        # Generate query embedding
        if not self.collection:
            raise RuntimeError("Vector database not available. Run kb-processor.py to build the collection.")
        
        query_embedding = self.embedding_model.encode(query).tolist()
        
        # Search in Chroma
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            include=['documents', 'metadatas', 'distances']
        )
        
        # Extract results
        documents = results['documents'][0] if results['documents'] else []
        metadatas = results['metadatas'][0] if results['metadatas'] else []
        distances = results['distances'][0] if results['distances'] else []
        
        # Convert distances to confidence scores (lower distance = higher confidence)
        confidences = [1 / (1 + dist) for dist in distances]
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0.0
        
        # Check if confidence meets threshold
        if avg_confidence < min_confidence or not documents:
            return self._out_of_scope_response(query, time.time() - start_time)
        
        # Extract topics and sources
        topics = [m.get('topic', 'General') for m in metadatas]
        sources = [m.get('source', 'Unknown') for m in metadatas]
        
        # Get most common topic
        primary_topic = max(set(topics), key=topics.count) if topics else "General"
        unique_sources = list(set(sources))
        
        # Synthesize answer from retrieved documents
        answer = self._synthesize_answer(query, documents, metadatas)
        
        response_time = time.time() - start_time
        
        return RetrievalResult(
            answer=answer,
            sources=unique_sources,
            topic=primary_topic,
            confidence=avg_confidence,
            documents=[
                {
                    'content': doc,
                    'metadata': meta,
                    'confidence': conf
                }
                for doc, meta, conf in zip(documents, metadatas, confidences)
            ],
            response_time=response_time
        )
    
    def _synthesize_answer(self, query: str, documents: List[str], metadatas: List[Dict]) -> str:
        """
        Synthesize a coherent answer from retrieved documents
        This is a simplified version - in production, you'd use an LLM here
        """
        # Combine relevant information
        combined_content = "\n\n".join(documents[:2])  # Top 2 documents
        
        # Extract key sentences (simplified NLP)
        sentences = re.split(r'[.!?]\s+', combined_content)
        
        # Filter relevant sentences (those containing query terms)
        query_terms = set(query.lower().split())
        relevant_sentences = [
            s for s in sentences 
            if len(s) > 20 and any(term in s.lower() for term in query_terms)
        ]
        
        if relevant_sentences:
            answer = '. '.join(relevant_sentences[:3]) + '.'
        else:
            # Fallback to first few sentences
            answer = '. '.join(sentences[:3]) + '.'
        
        # Add disclaimer
        disclaimer = ("\n\nThis is educational information based on UK cybersecurity best practice and not formal advice.")
        
        return answer + disclaimer
    
    def _out_of_scope_response(self, query: str, response_time: float) -> RetrievalResult:
        """Handle out-of-scope queries"""
        return RetrievalResult(
            answer="For active incidents or questions outside my knowledge base, please contact the IT department at IT@abetech.co.uk",
            sources=[],
            topic="Out of Scope",
            confidence=0.0,
            documents=[],
            response_time=response_time
        )
    
    def classify_intent(self, query: str) -> str:
        """
        Classify user intent based on query
        Uses zero-shot classification approach
        """
        query_lower = query.lower()
        
        # Intent patterns
        intent_patterns = {
            'phishing': ['phish', 'suspicious email', 'smish', 'spam', 'scam email'],
            'password': ['password', 'passphrase', 'credential', 'login'],
            'ransomware': ['ransom', 'encrypt', 'locked files', 'crypto'],
            'mfa': ['mfa', 'two-factor', '2fa', 'multi-factor', 'authentication'],
            'breach': ['breach', 'incident', 'data leak', 'compromise'],
            'gdpr': ['gdpr', 'data protection', 'privacy law'],
            'shadow_it': ['shadow it', 'unauthorized', 'unsanctioned'],
            'zero_trust': ['zero trust', 'zt', 'never trust'],
            'cloud': ['cloud', 'aws', 'azure', 'saas'],
            'social_engineering': ['social engineering', 'manipulation', 'pretexting']
        }
        
        # Check patterns
        for intent, patterns in intent_patterns.items():
            if any(pattern in query_lower for pattern in patterns):
                return intent
        
        return 'general'
    
    def get_similar_questions(self, query: str, top_k: int = 5) -> List[Dict]:
        """Find similar questions from FAQ database"""
        query_embedding = self.embedding_model.encode(query).tolist()
        
        if not self.collection:
            return []
        
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )
        
        similar = []
        if results['documents']:
            for doc, meta in zip(results['documents'][0], results['metadatas'][0]):
                similar.append({
                    'question': doc[:100] + '...' if len(doc) > 100 else doc,
                    'topic': meta.get('topic', 'General')
                })
        
        return similar
    
    def health_check(self) -> Dict:
        """Check RAG system health"""
        if not self.collection:
            return {
                'status': 'unhealthy',
                'error': self.init_error or 'Collection not loaded. Run kb-processor.py first.'
            }
        
        try:
            count = self.collection.count()
            return {
                'status': 'healthy',
                'document_count': count,
                'collection_name': self.collection.name,
                'embedding_model': 'all-MiniLM-L6-v2'
            }
        except Exception as e:
            return {
                'status': 'unhealthy',
                'error': str(e)
            }

# Example usage and testing
if __name__ == "__main__":
    retriever = RAGRetriever()
    
    # Test queries
    test_queries = [
        "How do I spot a phishing email?",
        "What is a strong password?",
        "How should I respond to a ransomware attack?",
        "What is multi-factor authentication?",
        "When must I report a data breach?"
    ]
    
    print("Testing RAG Retriever:\n")
    for query in test_queries:
        print(f"Query: {query}")
        result = retriever.retrieve(query)
        print(f"Topic: {result.topic}")
        print(f"Confidence: {result.confidence:.2f}")
        print(f"Sources: {', '.join(result.sources)}")
        print(f"Answer: {result.answer[:200]}...")
        print(f"Response Time: {result.response_time:.3f}s")
        print("-" * 80)
