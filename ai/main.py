import logging

from fastapi import FastAPI

from features.lessons.router import router as lessons_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(name)s | %(message)s")

app = FastAPI(title="EduBot AI")
app.include_router(lessons_router)
