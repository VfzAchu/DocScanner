import os
import shutil
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from pymongo.database import Database
from datetime import datetime, timezone
from app.api.deps import get_current_user
from app.db.database import get_db
from app.schemas.document import DocumentResponse
from app.rag.pipeline import process_pdf_and_store

router = APIRouter()

@router.post("/pdf", response_model=DocumentResponse)
async def upload_pdf(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db: Database = Depends(get_db)
):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed.")
    
    # Save file
    file_path = os.path.join("uploads", f"{current_user['_id']}_{file.filename}")
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Save to DB
    new_doc = {
        "filename": file.filename,
        "user_id": current_user["_id"],
        "upload_date": datetime.now(timezone.utc)
    }
    result = db.documents.insert_one(new_doc)
    new_doc["_id"] = str(result.inserted_id)
    
    # Process and store in Chroma
    collection_name = f"user_{current_user['_id']}"
    try:
        process_pdf_and_store(file_path, collection_name)
    except Exception as e:
        # Rollback DB in case of RAG error
        db.documents.delete_one({"_id": result.inserted_id})
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")
        
    return new_doc

@router.get("/documents", response_model=list[DocumentResponse])
def get_documents(current_user: dict = Depends(get_current_user), db: Database = Depends(get_db)):
    docs_cursor = db.documents.find({"user_id": current_user["_id"]})
    docs = []
    for doc in docs_cursor:
        doc["_id"] = str(doc["_id"])
        docs.append(doc)
    return docs
