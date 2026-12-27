from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List

import fitz  # PyMuPDF


@dataclass
class ExtractedImage:
    page_number: int
    index: int
    ext: str
    data: bytes


class PdfImageExtractor:
    def __init__(self, min_width: int = 80, min_height: int = 80) -> None:
        self.min_width = min_width
        self.min_height = min_height

    def extract_by_page(self, pdf_path: Path) -> Dict[int, List[ExtractedImage]]:
        images_by_page: Dict[int, List[ExtractedImage]] = {}

        with fitz.open(pdf_path) as doc:
            for page_idx, page in enumerate(doc, start=1):
                page_images: List[ExtractedImage] = []
                seen_xrefs = set()

                for img_info in page.get_images(full=True):
                    xref = img_info[0]
                    if xref in seen_xrefs:
                        continue
                    seen_xrefs.add(xref)

                    raw = doc.extract_image(xref)
                    width = raw.get("width", 0)
                    height = raw.get("height", 0)
                    if width < self.min_width or height < self.min_height:
                        continue

                    page_images.append(
                        ExtractedImage(
                            page_number=page_idx,
                            index=len(page_images) + 1,
                            ext=raw.get("ext", "png"),
                            data=raw["image"],
                        )
                    )

                if page_images:
                    images_by_page[page_idx] = page_images

        return images_by_page