from pydantic import BaseModel, Field
from datetime import datetime

class DocumentResponse(BaseModel):
    id: str = Field(alias="_id")
    filename: str
    upload_date: datetime

    class Config:
        populate_by_name = True
