# app/config.py
from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    mongodb_uri: str = Field(..., env="MONGODB_URI")
    mongodb_db: str = Field("ai_kb", env="MONGODB_DB")
    mongodb_collection: str = Field("embeddings", env="MONGODB_COLLECTION")
    ollama_base_url: str = Field("http://localhost:11434", env="OLLAMA_BASE_URL")

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
