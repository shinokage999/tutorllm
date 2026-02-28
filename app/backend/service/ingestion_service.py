from langchain_community.document_loaders import PyPDFLoader, YoutubeLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from core.config import settings
from vectorstore.faiss_store import add_documents
import os
import tempfile
from fastapi import UploadFile


def split_documents(docs):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.CHUNK_SIZE,
        chunk_overlap=settings.CHUNK_OVERLAP
    )
    return splitter.split_documents(docs)


def ingest_pdf(file: UploadFile):
    """
    Ingest PDF from uploaded file into the vector store.
    """
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
        tmp_file.write(file.file.read())
        tmp_path = tmp_file.name

    try:
        loader = PyPDFLoader(tmp_path)
        docs = loader.load()

        if not docs:
            raise ValueError("PDF appears to be empty or unreadable.")

        for doc in docs:
            doc.metadata["source_type"] = "pdf"
            doc.metadata["source"] = file.filename

        split_docs = split_documents(docs)

        # add_documents handles both create and append cases
        add_documents(split_docs)

    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)


def ingest_youtube(url: str):
    """
    Ingest YouTube video transcript into the vector store.
    """
    loader = YoutubeLoader.from_youtube_url(url, add_video_info=False)
    docs = loader.load()

    if not docs:
        raise ValueError("No transcript found for this YouTube video.")

    for doc in docs:
        doc.metadata["source_type"] = "youtube"
        doc.metadata["source"] = url

    split_docs = split_documents(docs)
    add_documents(split_docs)