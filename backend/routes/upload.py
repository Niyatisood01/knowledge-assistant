from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pathlib import Path
import shutil

from backend.services.ingest import ingest_pdf
from backend.auth.dependencies import get_current_user


router = APIRouter()

UPLOAD_DIR = Path("docs")
UPLOAD_DIR.mkdir(exist_ok=True)


@router.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user)
):

    print("Authenticated user:", current_user)

    # Check if uploaded file is a PDF
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    # Save uploaded PDF
    file_path = UPLOAD_DIR / file.filename

    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Ingest PDF
    result = ingest_pdf(str(file_path))

    return {
        "message": "PDF uploaded, indexed, and knowledge graph created successfully",
        "filename": file.filename,
        "uploaded_by": current_user["sub"],
        "chunks_created": result["chunks_created"],
        "document_id": result["document_id"],
        "nodes_created": result["nodes_created"],
        "relationships_created": result["relationships_created"],
    }