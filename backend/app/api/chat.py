from fastapi import APIRouter, Depends, HTTPException
from pymongo.database import Database
from bson import ObjectId
from datetime import datetime, timezone
from app.api.deps import get_current_user
from app.db.database import get_db
from app.schemas.chat import MessageCreate, MessageResponse, ChatHistoryResponse
from app.rag.pipeline import get_answer

router = APIRouter()

@router.post("/", response_model=MessageResponse)
def chat_with_docs(
    message_in: MessageCreate,
    current_user: dict = Depends(get_current_user),
    db: Database = Depends(get_db)
):
    collection_name = f"user_{current_user['_id']}"
    
    # Try to get answer from RAG pipeline
    try:
        answer = get_answer(message_in.content, collection_name)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating answer: {str(e)}")
        
    # Get or create a default chat history for this user
    chat = db.chat_histories.find_one({"user_id": current_user["_id"]})
    if not chat:
        new_chat = {
            "user_id": current_user["_id"],
            "title": "Main Conversation",
            "created_at": datetime.now(timezone.utc)
        }
        result = db.chat_histories.insert_one(new_chat)
        chat_id = str(result.inserted_id)
    else:
        chat_id = str(chat["_id"])
        
    # Save user message
    user_msg = {
        "chat_id": chat_id,
        "role": "user",
        "content": message_in.content,
        "created_at": datetime.now(timezone.utc)
    }
    db.messages.insert_one(user_msg)
    
    # Save assistant message
    ai_msg = {
        "chat_id": chat_id,
        "role": "assistant",
        "content": answer,
        "created_at": datetime.now(timezone.utc)
    }
    ai_result = db.messages.insert_one(ai_msg)
    ai_msg["_id"] = str(ai_result.inserted_id)
    
    return ai_msg

@router.get("/history", response_model=list[ChatHistoryResponse])
def get_chat_history(
    current_user: dict = Depends(get_current_user),
    db: Database = Depends(get_db)
):
    histories_cursor = db.chat_histories.find({"user_id": current_user["_id"]})
    histories = []
    for h in histories_cursor:
        h["_id"] = str(h["_id"])
        messages_cursor = db.messages.find({"chat_id": h["_id"]}).sort("created_at", 1)
        msgs = []
        for m in messages_cursor:
            m["_id"] = str(m["_id"])
            msgs.append(m)
        h["messages"] = msgs
        histories.append(h)
    return histories

@router.delete("/clear")
def clear_chat(
    current_user: dict = Depends(get_current_user),
    db: Database = Depends(get_db)
):
    histories_cursor = db.chat_histories.find({"user_id": current_user["_id"]})
    for h in histories_cursor:
        chat_id_str = str(h["_id"])
        db.messages.delete_many({"chat_id": chat_id_str})
        db.chat_histories.delete_one({"_id": h["_id"]})
    return {"message": "Chat history cleared"}
