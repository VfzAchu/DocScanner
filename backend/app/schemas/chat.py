from pydantic import BaseModel, Field
from typing import List
from datetime import datetime

class MessageCreate(BaseModel):
    content: str

class MessageResponse(BaseModel):
    id: str = Field(alias="_id")
    role: str
    content: str
    created_at: datetime = None

    class Config:
        populate_by_name = True

class ChatHistoryResponse(BaseModel):
    id: str = Field(alias="_id")
    title: str
    messages: List[MessageResponse] = []
    created_at: datetime = None

    class Config:
        populate_by_name = True
