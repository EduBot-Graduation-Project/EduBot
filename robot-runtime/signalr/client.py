from signalrcore.hub_connection_builder import HubConnectionBuilder
from core.config import HUB_URL, CLASSROOM_ID
from shared.contracts import (
    JOIN_CLASSROOM,
    DELIVER_CHUNK,
    SESSION_ENDED,
    AUDIO_FINISHED,
    ClassroomChunkDto,
    EmotionTypeEnum,
    ChunkTypeEnum,
)
from core.runtime import deliver_chunk, session_ended

hub = HubConnectionBuilder().with_url(HUB_URL).build()

# Join To Classroom When Start The App
def on_connected():
    print("Connected")
    hub.send(JOIN_CLASSROOM, [CLASSROOM_ID])

hub.on_open(on_connected)

# Listen On Events From .NET
def on_deliver_chunk(args):
    data = args[0]
    chunk = ClassroomChunkDto(
        boardText=data["boardText"],
        audioUrl=data["audioUrl"],
        imageUrl=data["imageUrl"],
        chunkTypeEnum=ChunkTypeEnum(data["chunkTypeEnum"]),
        emotionTypeEnum=EmotionTypeEnum(data["emotionTypeEnum"]),
        sessionId=data["sessionId"],
        pageNumber=data["pageNumber"],
        pageTitle=data.get("pageTitle"),
    )

    def notify_done():
        send_audio_finished(chunk.sessionId)

    deliver_chunk(chunk, notify_done)


hub.on(DELIVER_CHUNK, on_deliver_chunk)


# Listen On Session Ended
def on_session_ended(args):
    session_id: str = args[0]
    session_ended(session_id)


hub.on(SESSION_ENDED, on_session_ended)


# AudioFinished Event To Send When Chunk Audio File Done
def send_audio_finished(session_id: str):
    try:
        hub.send(AUDIO_FINISHED, [session_id])
    except Exception as e:
        print(f"[SIGNALR] Failed to send AudioFinished: {e}")
