from pydantic import BaseModel
from dotenv import load_dotenv
import os

load_dotenv()

class Settings(BaseModel):
    ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    chat_model: str = os.getenv("OLLAMA_CHAT_MODEL", "phi3")
    embed_model: str = os.getenv("OLLAMA_EMBED_MODEL", "mxbai-embed-large")

settings = Settings()
