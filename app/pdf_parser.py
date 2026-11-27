import fitz
import pytesseract
from pdf2image import convert_from_path

pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)


def extract_text_from_pdf(pdf_path):

    text = ""

    # Try normal PDF extraction first
    doc = fitz.open(pdf_path)

    for page in doc:
        text += page.get_text()

    doc.close()

    # OCR fallback for scanned PDFs
    if not text.strip():

        print("Scanned PDF detected. Running OCR...")

        images = convert_from_path(
            pdf_path,
            dpi=300,
            poppler_path=r"C:\Users\ashu0\Downloads\Release-26.02.0-0\poppler-26.02.0\Library\bin"
        )

        for image in images:

            custom_config = r'--oem 3 --psm 6'

            text += pytesseract.image_to_string(
                image,
                config=custom_config
            )

    print("\n===== OCR TEXT =====")
    print(text)

    return text