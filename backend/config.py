import os
from datetime import timedelta

from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "change-me")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "change-jwt-secret")
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{os.path.join(os.path.dirname(__file__), 'healthcare.db')}",
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=1)
    UPLOAD_FOLDER = os.getenv(
        "UPLOAD_FOLDER",
        os.path.join(os.path.dirname(__file__), "uploads"),
    )
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    STREAM_API_KEY = os.getenv("STREAM_API_KEY", "")
    STREAM_API_SECRET = os.getenv("STREAM_API_SECRET", "")
    STREAM_CHAT_TYPE = os.getenv("STREAM_CHAT_TYPE", "messaging")
    STREAM_CALL_TYPE = os.getenv("STREAM_CALL_TYPE", "default")
    FRONTEND_URLS = os.getenv(
        "FRONTEND_URLS",
        "http://localhost:5173,http://localhost:5174,http://localhost:5175",
    ).split(",")
