import easyocr
import numpy as np
from PIL import Image


# Lazy loading for the reader to prevent slow startup
_reader = None

def get_reader():
    global _reader
    if _reader is None:
        print("Initializing EasyOCR Reader...")  # Log for debugging
        _reader = easyocr.Reader(['en'])
    return _reader

def extract_text(image_file):
    """
    Extract text from an image file using EasyOCR.
    Supports Django UploadedFile, file paths, or bytes.
    """
    try:
        # Open image using PIL to handle various formats
        img = Image.open(image_file)
        
        # Convert to numpy array which EasyOCR expects
        img_np = np.array(img)
        
        # Get reader instance
        reader = get_reader()
        
        # Perform OCR
        # paragraph=True groups text into paragraphs, which is better for news articles
        result = reader.readtext(img_np, detail=0, paragraph=True)
        
        # Join detected text blocks with newlines to preserve structure
        text = "\n\n".join(result)
        
        cleaned_text = text.strip()
        if not cleaned_text:
            return "[OCR] No legible text found in image."
            
        return cleaned_text
        
    except Exception as e:
        print(f"OCR Error: {e}")
        return f"[Error] processing image: {str(e)}"
