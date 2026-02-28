from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaEmbeddings
from core.config import settings

# Global in-memory vectorstore instance
_vectorstore = None


def get_embeddings():
    return OllamaEmbeddings(model=settings.EMBEDDING_MODEL)


def get_vectorstore():
    """
    Returns the in-memory FAISS instance.
    Raises if no documents have been ingested yet this session.
    """
    if _vectorstore is None:
        raise ValueError("Vector store not found. Please ingest documents first.")
    return _vectorstore


def create_vectorstore(docs):
    """
    Create a new in-memory FAISS index from documents.
    Replaces any existing index.
    """
    global _vectorstore

    embeddings = get_embeddings()
    _vectorstore = FAISS.from_documents(docs, embeddings)

    return _vectorstore


def add_documents(docs):
    """
    Add new documents to the existing in-memory index.
    If no index exists yet, creates one from the provided docs.
    """
    global _vectorstore

    if _vectorstore is not None:
        _vectorstore.add_documents(docs)
    else:
        _vectorstore = FAISS.from_documents(docs, get_embeddings())

    return _vectorstore


def reset_vectorstore():
    """
    Clear the in-memory index. Called on server startup for a fresh session.
    """
    global _vectorstore
    _vectorstore = None