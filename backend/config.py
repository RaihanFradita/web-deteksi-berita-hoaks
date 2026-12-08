import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    PORT = int(os.getenv("PORT", 5000))
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

    DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
    DB_HOST = os.getenv("DB_HOST", "").strip()
    DB_PORT = int(os.getenv("DB_PORT") or 5432)
    DB_USER = os.getenv("DB_USER", "postgres").strip()
    DB_PASSWORD = os.getenv("DB_PASSWORD", "").strip()
    DB_NAME = os.getenv("DB_NAME", "postgres").strip()

    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "hoaxdetect-super-secret-jwt-key-2026")
    JWT_EXPIRATION_HOURS = 24
