from fastapi import FastAPI

from backend.api.routes import router as tts_router

app = FastAPI(
    title="Educational Robot - Text To Speech",
    description="Text To Speech API",
    version="1.0.0"
)

app.include_router(tts_router)


@app.get("/")
def home():
    return {
        "message": "Educational Robot TTS API is running"
    }
