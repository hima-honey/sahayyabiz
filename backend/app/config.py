import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    """Application configuration loaded from environment variables."""

    SECRET_KEY = os.getenv("JWT_SECRET", "sahayabiz-dev-secret-change-in-production")
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/sahayabiz")
    MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "sahayabiz")
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
    PORT = int(os.getenv("PORT", "5001"))
    LOCAL_SNAPSHOT_PATH = os.path.join(
        os.path.dirname(os.path.dirname(__file__)), "data", "local_mongo_snapshot.json"
    )
