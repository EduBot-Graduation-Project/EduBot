import argparse
import logging
import sys
from pathlib import Path

from .chunker import ContentChunker
from .cleaner import TextCleaner
from shared.file_storage import storage

from .config import settings
from .schemas import GradeLevelEnum
from .extractor import PdfLessonExtractor


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract chunks from a lesson PDF")
    parser.add_argument("pdf", type=Path, help="path to the PDF file")
    parser.add_argument("--lesson-id", default="00000000-0000-0000-0000-000000000001")
    parser.add_argument("--grade", default=None, choices=[g.value for g in GradeLevelEnum],
                        help="student level used for the Egyptian rewrite, e.g. Grade5")
    parser.add_argument("--out", type=Path, default=None, help="output JSON path")
    parser.add_argument(
        "--egyptian",
        action="store_true",
        help="rewrite the speech in Egyptian Arabic with Gemini (needs GEMINI_API_KEY in ai/.env)",
    )
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")
    # a normal path, or just a file name that sits in <storage root>/lessons
    pdf = args.pdf if args.pdf.exists() else storage.resolve_lesson_file(str(args.pdf))
    out = args.out or Path(f"{pdf.stem}.chunks.json")  # next to where you run the command

    extractor = PdfLessonExtractor(
        cleaner=TextCleaner(),
        chunker=ContentChunker(max_chars=settings.max_chunk_chars),
        storage=storage,
    )
    payload = extractor.process(pdf_path=pdf, lesson_id=args.lesson_id)
    if args.egyptian:
        from features.llm.egyptian import EgyptianRewriter

        rewriter = EgyptianRewriter()
        done = sum(rewriter.rewrite_page(page, GradeLevelEnum(args.grade) if args.grade else None) for page in payload.pages)
        print(f"Egyptian speech written for {done} chunks")

    out.write_text(payload.model_dump_json(indent=2), encoding="utf-8")

    total = sum(len(p.chunks) for p in payload.pages)
    print(f"Done: {len(payload.pages)} pages, {total} chunks -> {out}")


if __name__ == "__main__":
    sys.exit(main())
