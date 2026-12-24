import os
from dotenv import load_dotenv

load_dotenv()

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5019")
HUB_URL = f"{BACKEND_URL}/classroom-hub"
CLASSROOM_ID = os.getenv("CLASSROOM_ID", "")
STORAGE_BASE_PATH = os.getenv("STORAGE_BASE_PATH", "")
