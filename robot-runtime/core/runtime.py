from emotions.handler import set_emotion
from hardware.handler import set_led, stop_led
from shared.contracts import ClassroomChunkDto, EmotionTypeEnum
from speech.handler import play_audio, stop_audio


def deliver_chunk(chunk:ClassroomChunkDto):
    emotion = chunk.emotionTypeEnum
    audio_url = chunk.audioUrl
    set_emotion(emotion)
    set_led(emotion)
    if audio_url and audio_url.strip():
        play_audio(audio_url)

def session_ended(session_id:str):
    stop_audio()
    stop_led()
    set_emotion(EmotionTypeEnum.Neutral)
    print(session_id)