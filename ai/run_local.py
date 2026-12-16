"""Try the AI pipeline on your own computer, without the backend.

    python run_local.py lesson.pdf --text-only      only the text of the PDF (no LLM)
    python run_local.py lesson.pdf --grade Grade6   the whole thing (needs GEMINI_API_KEY)
    python run_local.py lesson.pdf --grade Grade6 --audio   also creates the mp3 files (needs TTS key + FFmpeg)

The PDF is a normal path, or just a file name that sits in <storage root>/lessons.
Run it from the ai folder.
"""
import argparse
import logging
import sys
from pathlib import Path

from shared.file_storage import storage

from api.schemas import ApiResponse, GradeLevelEnum
from api.service import generate_payload
from text_extract.extractor import PdfTextExtractor


def main() -> None:
    parser = argparse.ArgumentParser(description="Lesson PDF -> text -> LLM -> lesson JSON")
    parser.add_argument("pdf", type=Path, help="path to the PDF file, or its name inside <storage>/lessons")
    parser.add_argument("--grade", default=None, choices=[g.value for g in GradeLevelEnum],
                        help="student level, e.g. Grade5")
    parser.add_argument("--text-only", action="store_true",
                        help="only extract the text of the PDF and write it to a .txt file (no LLM)")
    parser.add_argument("--audio", action="store_true",
                        help="also create the audio (mp3) of every chunk, saved in <storage>/audios")
    parser.add_argument("--out", type=Path, default=None, help="output file path")
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")
    pdf = args.pdf if args.pdf.exists() else storage.resolve_lesson_file(str(args.pdf))

    pages = PdfTextExtractor().extract(pdf)

    if args.text_only:
        out = args.out or Path(f"{pdf.stem}.text.txt")  # next to where you run the command
        out.write_text(
            "\n\n".join(f"===== Page {p.pageNumber} =====\n{p.text}" for p in pages),
            encoding="utf-8",
        )
        print(f"Done: {len(pages)} pages -> {out}")
        return

    payload = generate_payload(pages, GradeLevelEnum(args.grade) if args.grade else None)
    if args.audio:
        from audio import synthesize_lesson

        synthesize_lesson(pdf.stem, payload.pages, storage)
    response = ApiResponse(isSuccess=True, message="Lesson processed successfully.", data=payload)

    out = args.out or Path(f"{pdf.stem}.chunks.json")
    out.write_text(response.model_dump_json(indent=2), encoding="utf-8")
    total = sum(len(p.chunks) for p in payload.pages)
    print(f"Done: {len(payload.pages)} pages, {total} chunks -> {out}")


if __name__ == "__main__":
    sys.exit(main())
