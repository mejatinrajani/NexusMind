import os
from concurrent.futures import ThreadPoolExecutor
from typing import List, Dict, Any, Optional
import fitz
import boto3
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.logger import setup_logger

logger = setup_logger("ingestion.parser")


class UniversalParser:
    """
    Hybrid High-Speed Document Parser:
    - Extracts selectable PDF text locally via PyMuPDF in milliseconds.
    - Routes only scanned/image-only PDF pages and image files to AWS Textract in parallel.
    - Natively parses .md, .txt, .csv, .json, and .docx files.
    - Produces Small-to-Big Parent-Child chunks for Advanced RAG.
    """

    def __init__(
        self,
        parent_chunk_size: int = 1200,
        parent_overlap: int = 100,
        child_chunk_size: int = 250,
        child_overlap: int = 25,
    ):
        self._textract_client = None

        self.parent_splitter = RecursiveCharacterTextSplitter(
            chunk_size=parent_chunk_size,
            chunk_overlap=parent_overlap,
            separators=["\n\n", "\n", ".", " ", ""],
        )
        self.child_splitter = RecursiveCharacterTextSplitter(
            chunk_size=child_chunk_size,
            chunk_overlap=child_overlap,
            separators=["\n\n", "\n", ".", " ", ""],
        )

    @property
    def textract_client(self):
        if self._textract_client is None:
            self._textract_client = boto3.client("textract")
        return self._textract_client

    def process_file(self, file_path: str) -> List[Dict[str, Any]]:
        filename = os.path.basename(file_path)
        _, ext = os.path.splitext(filename)
        ext = ext.lower()

        logger.info(f"Parsing file: {filename} (ext: {ext})")
        raw_pages: List[Dict[str, Any]] = []

        try:
            if ext == ".pdf":
                raw_pages = self._parse_pdf_hybrid(file_path)
            elif ext in [".png", ".jpg", ".jpeg", ".tiff", ".tif"]:
                raw_pages = self._parse_image_via_textract(file_path)
            elif ext in [".txt", ".md", ".markdown", ".csv", ".json"]:
                raw_pages = self._parse_plain_text(file_path)
            elif ext == ".docx":
                raw_pages = self._parse_docx(file_path)
            else:
                logger.warning(f"Unsupported file extension: {ext}")
                return []

            if not raw_pages:
                return []

            return self._chunk_pages(raw_pages, filename)

        except Exception as e:
            logger.error(f"Extraction failed for {filename}: {str(e)}", exc_info=True)
            return []

    def _ocr_image_bytes(self, image_bytes: bytes) -> str:
        response = self.textract_client.detect_document_text(
            Document={"Bytes": image_bytes}
        )
        lines = [
            item["Text"]
            for item in response.get("Blocks", [])
            if item.get("BlockType") == "LINE" and item.get("Text")
        ]
        return "\n".join(lines).strip()

    def _parse_pdf_hybrid(self, file_path: str) -> List[Dict[str, Any]]:
        """
        Uses instant local PyMuPDF extraction for digital pages.
        Falls back to parallel AWS Textract OCR only for scanned/image-only pages.
        """
        doc = fitz.open(file_path)
        total_pages = len(doc)
        extracted_by_page: Dict[int, str] = {}
        ocr_queue: List[tuple] = []

        for i in range(total_pages):
            page = doc[i]
            local_text = (page.get_text("text") or "").strip()

            # If a page has meaningful selectable text, skip Textract completely
            if len(local_text) >= 50:
                extracted_by_page[i + 1] = local_text
            else:
                pix = page.get_pixmap(dpi=150)
                ocr_queue.append((i + 1, pix.tobytes("jpeg")))

        doc.close()

        logger.info(
            f"PDF hybrid scan complete: {len(extracted_by_page)}/{total_pages} pages extracted locally, "
            f"{len(ocr_queue)}/{total_pages} pages queued for parallel AWS Textract OCR."
        )

        if ocr_queue:
            def run_ocr(item):
                page_num, img_bytes = item
                logger.info(f"Running AWS Textract OCR on scanned page {page_num}/{total_pages}...")
                return page_num, self._ocr_image_bytes(img_bytes)

            with ThreadPoolExecutor(max_workers=4) as executor:
                for page_num, ocr_text in executor.map(run_ocr, ocr_queue):
                    if ocr_text:
                        extracted_by_page[page_num] = ocr_text

        return [
            {"page": page_num, "text": extracted_by_page[page_num]}
            for page_num in sorted(extracted_by_page.keys())
            if extracted_by_page[page_num].strip()
        ]

    def _parse_image_via_textract(self, file_path: str) -> List[Dict[str, Any]]:
        with open(file_path, "rb") as document:
            image_bytes = document.read()
        page_text = self._ocr_image_bytes(image_bytes)
        if page_text:
            return [{"text": page_text, "page": 1}]
        return []

    def _parse_plain_text(self, file_path: str) -> List[Dict[str, Any]]:
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            text = f.read().strip()
        if not text:
            return []
        return [{"text": text, "page": 1}]

    def _parse_docx(self, file_path: str) -> List[Dict[str, Any]]:
        try:
            from docx import Document as DocxDocument
        except ImportError:
            logger.error("python-docx is not installed. Run: pip install python-docx")
            return []

        doc = DocxDocument(file_path)
        blocks = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if cells:
                    blocks.append(" | ".join(cells))

        full_text = "\n\n".join(blocks).strip()
        if not full_text:
            return []
        return [{"text": full_text, "page": 1}]

    def _chunk_pages(self, pages: List[Dict[str, Any]], filename: str) -> List[Dict[str, Any]]:
        chunks = []
        for page_data in pages:
            parent_splits = self.parent_splitter.split_text(page_data["text"])

            for p_idx, parent_text in enumerate(parent_splits):
                parent_id = f"{filename}_p{page_data['page']}_parent{p_idx}"
                child_splits = self.child_splitter.split_text(parent_text)

                for c_idx, child_text in enumerate(child_splits):
                    chunk_id = f"{parent_id}_child{c_idx}"
                    chunks.append({
                        "id": chunk_id,
                        "text": child_text,
                        "metadata": {
                            "source": filename,
                            "page": page_data["page"],
                            "chunk_id": chunk_id,
                            "parent_id": parent_id,
                            "parent_text": parent_text,
                        },
                    })

        logger.info(f"Successfully chunked {len(chunks)} small-to-big vectors from {filename}")
        return chunks