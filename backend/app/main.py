
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.review import router as review_router
from app.routes.repository import router as repository_router


app = FastAPI(
    title="CodeSentinel AI",
    description="AI-powered code review and bug detection",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(
    review_router,
    prefix="/api",
    tags=["Code Review"]
)


app.include_router(
    repository_router,
    prefix="/api",
    tags=["Repository Review"]
)


@app.get("/")
async def home():
    return {
        "message": "Welcome to CodeSentinel AI",
        "status": "running"
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
