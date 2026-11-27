from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from app.upload import router as upload_router
from app.ask import router as ask_router
from app.report_history import router as report_router
from dotenv import load_dotenv
import os
load_dotenv()

app = FastAPI(
    title="Health Report Intelligence API"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload_router)
app.include_router(ask_router)
app.include_router(report_router)

@app.get("/")
def home():
    return {
        "message": "Health Report RAG API Running"
    }


@app.get("/health")
def health():
    return {
        "status": "ok"
    }