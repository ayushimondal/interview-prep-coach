import fitz

def extract_text(pdf_path: str) -> str:
    try:
        doc = fitz.open(pdf_path)
    except Exception as e:
        raise ValueError(f"Could not open PDF at '{pdf_path}': {e}")

    pages_text = []
    for page in doc:
        pages_text.append(page.get_text("text"))

    doc.close()

    full_text = "\n".join(pages_text).strip()

    if not full_text:
        raise ValueError(f"No readable text found in '{pdf_path}'. Is it a scanned image-only PDF?")

    return full_text
