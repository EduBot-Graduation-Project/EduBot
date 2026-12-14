from fastapi import FastAPI

from backend.api.routes import router as tts_router
from features.lessons.router import router as lessons_router

app = FastAPI(
    title="Educational Robot",
    description="AI Lesson Processing and Text To Speech",
    version="1.0.0"
)

app.include_router(tts_router)
app.include_router(lessons_router)


@app.get("/")
def home():
    return {
        "message": "Educational Robot API is running"
    }