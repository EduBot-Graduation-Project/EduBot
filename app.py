
import json
from pathlib import Path

import requests
import streamlit as st


API_URL = "http://127.0.0.1:8001"
LESSON_FILE = Path(__file__).resolve().parent / "data" / "lesson.chunks.json"
VOICE_NAME = "Puck"


st.set_page_config(
    page_title="Educational Robot",
    page_icon="🤖",
    layout="centered"
)

st.title("🤖 Educational Robot")
st.subheader("Automatic Lecture Text to Speech")
st.write(
    "The robot will convert the lecture into 4 audio files, "
    "each containing 5 chunks."
)


def load_chunks():
    if not LESSON_FILE.exists():
        raise FileNotFoundError(
            f"Lesson file not found: {LESSON_FILE}"
        )

    with LESSON_FILE.open("r", encoding="utf-8") as file:
        lesson = json.load(file)

    chunks = []

    for page in lesson.get("lessonPages", []):
        for chunk in page.get("lessonChunks", []):
            speech_text = chunk.get("speechText", "").strip()

            if speech_text:
                chunks.append({
                    "id": chunk.get("orderIndex"),
                    "text": speech_text
                })

    return sorted(chunks, key=lambda item: item["id"])


try:
    chunks = load_chunks()
    st.success(f"Loaded {len(chunks)} lecture chunks successfully.")

except Exception as error:
    st.error(f"Could not load the lecture: {error}")
    st.stop()


# Select which API key to use
key_options = {
    "مفتاحي": "main",
    "مفتاح صاحبتي": "team"
}

selected_key_label = st.selectbox(
    "اختاري مفتاح الـ API المستخدم:",
    options=list(key_options.keys())
)

key_owner = key_options[selected_key_label]

st.info(f"Selected robot voice: {VOICE_NAME}")
st.info(f"Selected API key: {selected_key_label}")
st.info("Audio output: 4 files, 5 chunks per file.")


if st.button("Generate All Lecture Audio", use_container_width=True):

    if not chunks:
        st.warning("No lecture chunks found.")
        st.stop()

    status_text = st.empty()
    progress_bar = st.progress(0)

    generated_audio = []
    failed_parts = []

    try:
        status_text.info("Generating the 4 lecture audio parts...")

        response = requests.post(
            f"{API_URL}/lesson/generate",
            params={
                "voice_name": VOICE_NAME,
                "key_owner": key_owner
            },
            timeout=1800
        )

        response.raise_for_status()
        result = response.json()

        part_files = result.get("part_files", [])

        if not part_files:
            st.error("The backend did not return any audio parts.")
            st.stop()

        st.success(
            f"Generated {len(part_files)} audio parts successfully."
        )

        st.divider()
        st.subheader("Generated Audio Files")

        for index, audio_file in enumerate(part_files, start=1):

            status_text.info(
                f"Downloading Part {index}/{len(part_files)}..."
            )

            try:
                audio_response = requests.get(
                    f"{API_URL}/audio/{audio_file}",
                    timeout=120
                )

                audio_response.raise_for_status()

                generated_audio.append({
                    "part_number": index,
                    "audio": audio_response.content,
                    "file_name": audio_file
                })

            except requests.exceptions.RequestException as error:
                failed_parts.append(index)
                st.error(f"Part {index} download failed: {error}")

            progress_bar.progress(index / len(part_files))

        status_text.success("Audio process finished.")

        for item in generated_audio:
            st.markdown(f"**Audio Part {item['part_number']}**")

            st.audio(item["audio"], format="audio/mpeg")

            st.download_button(
                label=f"Download Part {item['part_number']}",
                data=item["audio"],
                file_name=f"lecture_part_{item['part_number']}.mp3",
                mime="audio/mpeg",
                key=f"download_part_{item['part_number']}"
            )

        st.success(
            f"Successfully downloaded {len(generated_audio)} "
            f"out of {len(part_files)} audio parts."
        )

        if failed_parts:
            st.warning(f"Parts that failed to download: {failed_parts}")

    except requests.exceptions.RequestException as error:
        status_text.error("Could not generate the lecture audio.")
        st.error(f"Backend request failed: {error}")

    except (KeyError, ValueError) as error:
        st.error(f"Invalid backend response: {error}")


st.caption("Graduation Project - Text to Speech")
