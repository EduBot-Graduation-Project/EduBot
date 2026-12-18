from emotions.handler import set_emotion
from hardware.handler import set_led, stop_led
from shared.contracts import ClassroomChunkDto, EmotionTypeEnum
from speech.handler import play_audio, stop_audio


def deliver_chunk(chunk: ClassroomChunkDto, on_audio_finished):
    emotion = chunk.emotionTypeEnum
    set_emotion(emotion)
    set_led(emotion)
    play_audio(chunk.audioUrl, on_audio_finished)


def session_ended(session_id:str):
    stop_audio()
    stop_led()
    set_emotion(EmotionTypeEnum.Neutral)
    print(session_id)