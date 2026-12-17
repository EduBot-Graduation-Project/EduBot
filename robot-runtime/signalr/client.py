from signalrcore.hub_connection_builder import HubConnectionBuilder
from core.config import HUB_URL, CLASSROOM_ID
from shared.contracts import JOIN_CLASSROOM, DELIVER_CHUNK, SESSION_ENDED, ClassroomChunkDto, EmotionTypeEnum, \
    ChunkTypeEnum
from core.runtime import deliver_chunk,session_ended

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
    deliver_chunk(chunk)


hub.on(DELIVER_CHUNK,on_deliver_chunk)

# Listen On Session Ended
def on_session_ended(args):
    session_id: str = args[0]
    session_ended(session_id)

hub.on(SESSION_ENDED,on_session_ended)