from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from api.routes import router
from core.config import settings
import vectorstore.faiss_store as faiss_store


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Reset in-memory index on startup — no disk access needed
    faiss_store.reset_vectorstore()
    print("[startup] In-memory vector store initialized. Ready for document ingestion.")
    yield
    # Reset on shutdown for good measure
    faiss_store.reset_vectorstore()
    print("[shutdown] In-memory vector store cleared.")


app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(router, prefix="/api", tags=["RAG"])


@app.get("/")
def root():
    return {
        "message": "Personal AI RAG API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="localhost",
        port=8000,
        reload=True
    )