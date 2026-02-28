from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # -----------------------
    # LLM Settings
    # -----------------------
    MODEL_NAME: str = "qwen3:8b-q4_K_M"
    TEMPERATURE: float = 0.2

    # -----------------------
    # Embedding Settings
    # -----------------------
    EMBEDDING_MODEL: str = "nomic-embed-text"

    # -----------------------
    # Chunking Settings
    # -----------------------
    CHUNK_SIZE: int = 800
    CHUNK_OVERLAP: int = 150

    # -----------------------
    # Retrieval Settings
    # -----------------------
    TOP_K: int = 3

    # -----------------------
    # Vector Store Settings
    # -----------------------
    FAISS_PATH: str = "data/faiss_index"

    # -----------------------
    # App Settings
    # -----------------------
    APP_NAME: str = "Personal AI RAG"
    DEBUG: bool = True

    class Config:
        env_file = ".env"


settings = Settings()