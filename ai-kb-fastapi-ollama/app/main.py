# app/main.py
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates

from app.routes.embed import router as embed_router
from app.routes.chat import router as chat_router

app = FastAPI(
    title="AI Knowledge Base (FastAPI + Ollama + MongoDB)",
    version="0.1.0",
)

# Templates directory
templates = Jinja2Templates(directory="app/templates")

# Simple CORS config for local dev (keep or tighten later)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # in prod, set explicit frontend origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    return {"status": "ok"}

# HTML: Chat page
@app.get("/", response_class=HTMLResponse)
async def chat_page(request: Request):
    return templates.TemplateResponse("chat.html", {"request": request})

# HTML: Upload page
@app.get("/upload", response_class=HTMLResponse)
async def upload_page(request: Request):
    return templates.TemplateResponse("upload.html", {"request": request})

# API routers
app.include_router(embed_router)
app.include_router(chat_router)
