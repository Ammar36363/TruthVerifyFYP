
import os
from dotenv import load_dotenv

load_dotenv()

key = os.getenv('GEMINI_API_KEY')
if key:
    print(f"GEMINI_API_KEY found: {key[:5]}...")
else:
    print("GEMINI_API_KEY NOT found")
