from fastapi import APIRouter, UploadFile, File, HTTPException
from schemas.request import AskRequest
from schemas.response import AskResponse
from service.rag_service import answer_query
from service.ingestion_service import ingest_pdf, ingest_youtube

router = APIRouter()


# -------------------------
# Ask Question Endpoint
# -------------------------
@router.post("/ask", response_model=AskResponse)
def ask_question(request: AskRequest):
    try:
        result = answer_query(request.query)
        return AskResponse(
            answer=result["answer"],
            sources=result["sources"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# -------------------------
# Ingest PDF Endpoint
# -------------------------
@router.post("/ingest/pdf")
def upload_pdf(file: UploadFile = File(...)):
    try:
        ingest_pdf(file)
        return {"message": "PDF successfully indexed."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# -------------------------
# Ingest YouTube Endpoint
# -------------------------
@router.post("/ingest/youtube")
def ingest_youtube_url(url: str):
    try:
        ingest_youtube(url)
        return {"message": "YouTube transcript indexed."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))