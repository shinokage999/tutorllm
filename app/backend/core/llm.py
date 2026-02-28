from langchain_ollama import ChatOllama
from core.config import settings


def get_llm():
    """
    Returns a configured LLM instance with timeout to prevent
    FastAPI from dropping the connection during long generations.
    """
    llm = ChatOllama(
        model=settings.MODEL_NAME,
        temperature=settings.TEMPERATURE,
        timeout=180,      # 3 minutes — enough for qwen3 thinking mode
        num_ctx=4096,     # context window
    )
    return llm