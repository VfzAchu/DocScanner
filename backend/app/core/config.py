from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Document Search Assistant"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = "super_secret_key_change_me"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 8
    MONGO_URI: str = "mongodb://localhost:27017"
    MONGO_DB_NAME: str = "doc_assistant_db"
    OPENAI_API_KEY: str = ""
    CHROMA_PERSIST_DIRECTORY: str = "./chroma_db"

    class Config:
        env_file = ".env"

settings = Settings()
