from fastapi import Depends
from pymongo.database import Database
from app.db.database import get_db

def get_current_user(db: Database = Depends(get_db)):
    # Bypass authentication and return a hardcoded single user.
    return {"_id": "default_user"}
