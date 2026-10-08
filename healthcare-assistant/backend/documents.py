import io
import os

import pypdfium2 as pdfium
import pytesseract
from PIL import Image
from pypdf import PdfReader

TESSERACT_PATH = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
if os.path.exists(TESSERACT_PATH):
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH

MAX_CHARS_PER_FILE = 6000
MAX_OCR_PAGES = 5


def ocr_image(img: Image.Image) -> str:
    img = img.convert("L")
    try:
        return pytesseract.image_to_string(img, lang="eng+hin+mar")
    except pytesseract.TesseractError:
        return pytesseract.image_to_string(img, lang="eng")


def ocr_pdf(data: bytes) -> str:
    pdf = pdfium.PdfDocument(data)
    text = ""
    for i in range(min(len(pdf), MAX_OCR_PAGES)):
        page_image = pdf[i].render(scale=2).to_pil()
        text += ocr_image(page_image) + "\n"
    return text


def pdf_text(data: bytes) -> str:
    reader = PdfReader(io.BytesIO(data))
    text = "\n".join((page.extract_text() or "") for page in reader.pages)
    if len(text.strip()) < 50:
        print("Few characters found, trying OCR on PDF")
        text = ocr_pdf(data)
    return text


def extract_text(filename: str, data: bytes) -> str:
    name = (filename or "").lower()
    try:
        if name.endswith(".pdf"):
            text = pdf_text(data)
        elif name.endswith(".txt"):
            text = data.decode("utf-8", errors="ignore")
        elif name.endswith((".jpg", ".jpeg", ".png")):
            text = ocr_image(Image.open(io.BytesIO(data)))
        else:
            return ""
    except pytesseract.TesseractNotFoundError:
        print("Tesseract is not installed or the path is wrong.")
        return ""
    except Exception as e:
        print("Could not read", filename, e)
        return ""
    return text.strip()[:MAX_CHARS_PER_FILE]