import os
import io
import fitz     
import boto3
from typing import List, Dict, Any
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.logger import setup_logger

logger = setup_logger("ingestion.parser")

class UniversalParser:
    """
    Tier 3 Enterprise Parser using AWS Textract.
    Offloads OCR and layout parsing to the cloud for maximum speed and accuracy.
    Now equipped with Parent-Child chunking for high-precision Advanced RAG.
    """
    
    def __init__(self, parent_chunk_size: int = 1200, parent_overlap: int = 100, child_chunk_size: int = 250, child_overlap: int = 25):
        # Initialize AWS Textract Client
        self.textract_client = boto3.client('textract')
        
        # 🚀 Advanced RAG: Parent-Child Splitting
        self.parent_splitter = RecursiveCharacterTextSplitter(
            chunk_size=parent_chunk_size,
            chunk_overlap=parent_overlap,
            separators=["\n\n", "\n", ".", " ", ""]
        )
        self.child_splitter = RecursiveCharacterTextSplitter(
            chunk_size=child_chunk_size,
            chunk_overlap=child_overlap,
            separators=["\n\n", "\n", ".", " ", ""]
        )

    def process_file(self, file_path: str) -> List[Dict[str, Any]]:
        filename = os.path.basename(file_path)
        _, ext = os.path.splitext(filename)
        ext = ext.lower()
        
        logger.info(f"Routing {filename} to AWS Textract for cloud extraction...")
        raw_pages = []

        try:
            if ext == ".pdf":
                raw_pages = self._parse_pdf_via_textract(file_path)
            elif ext in [".png", ".jpg", ".jpeg"]:
                raw_pages = self._parse_image_via_textract(file_path)
            else:
                logger.warning(f"Unsupported file extension for Textract: {ext}")
                return []
                
            return self._chunk_pages(raw_pages, filename)
            
        except Exception as e:
            logger.error(f"AWS Textract Extraction failed for {filename}: {str(e)}")
            return []

    def _parse_pdf_via_textract(self, file_path: str) -> List[Dict[str, Any]]:
        """
        Slices the PDF into memory buffers and hits the sync Textract API.
        This bypasses the need to upload documents to an S3 bucket first.
        """
        pages = []
        doc = fitz.open(file_path)
        
        for i in range(len(doc)):
            page = doc[i]
            logger.info(f"Uploading page {i+1}/{len(doc)} to AWS Textract...")
            
            # Render page to a high-quality image buffer (150-200 DPI recommended for OCR)
            pix = page.get_pixmap(dpi=150)
            image_bytes = pix.tobytes("jpeg")
            
            # Call AWS Textract
            response = self.textract_client.detect_document_text(
                Document={'Bytes': image_bytes}
            )
            
            # Reconstruct the page text while preserving reading order
            page_text = ""
            for item in response.get('Blocks', []):
                if item['BlockType'] == 'LINE':
                    page_text += item['Text'] + "\n"
                    
            if page_text.strip():
                pages.append({"text": page_text.strip(), "page": i + 1})
                
        doc.close()
        return pages

    def _parse_image_via_textract(self, file_path: str) -> List[Dict[str, Any]]:
        with open(file_path, 'rb') as document:
            image_bytes = bytearray(document.read())
            
        response = self.textract_client.detect_document_text(
            Document={'Bytes': image_bytes}
        )
        
        page_text = ""
        for item in response.get('Blocks', []):
            if item['BlockType'] == 'LINE':
                page_text += item['Text'] + "\n"
                
        if page_text.strip():
            return [{"text": page_text.strip(), "page": 1}]
        return []

    def _chunk_pages(self, pages: List[Dict[str, Any]], filename: str) -> List[Dict[str, Any]]:
        chunks = []
        for page_data in pages:
            # 1. Create large parent chunks
            parent_splits = self.parent_splitter.split_text(page_data["text"])
            
            for p_idx, parent_text in enumerate(parent_splits):
                parent_id = f"{filename}_p{page_data['page']}_parent{p_idx}"
                
                # 2. Create tiny child chunks from the parent
                child_splits = self.child_splitter.split_text(parent_text)
                
                for c_idx, child_text in enumerate(child_splits):
                    chunk_id = f"{parent_id}_child{c_idx}"
                    chunks.append({
                        "id": chunk_id,
                        "text": child_text, # The tiny chunk gets vectorized for precise matching
                        "metadata": {
                            "source": filename,
                            "page": page_data["page"],
                            "chunk_id": chunk_id,
                            "parent_id": parent_id,
                            "parent_text": parent_text # 🚀 The LLM reads the full parent text!
                        }
                    })
                
        logger.info(f"Successfully chunked {len(chunks)} small-to-big vectors from {filename}")
        return chunks