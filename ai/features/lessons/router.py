from fastapi import APIRouter, BackgroundTasks

from . import service
from .schemas import ApiResponse, ProcessLessonRequest

router = APIRouter()


@router.post("/ai/process-lesson", status_code=202, response_model=ApiResponse)
def process_lesson(request: ProcessLessonRequest, background_tasks: BackgroundTasks) -> ApiResponse:
    """Starts the work and answers at once. The result is sent to request.callbackUrl later."""
    background_tasks.add_task(service.process_lesson, request)
    return ApiResponse(isSuccess=True, message="Lesson processing started in background.")
