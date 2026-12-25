import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

# Absolute path to backend directory
BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEFAULT_DB_FILE = os.path.join(BACKEND_DIR, "mindcare.db").replace("\\", "/")

def get_database_url() -> str:
    env_url = os.getenv("DATABASE_URL")
    if env_url:
        return env_url
    
    # Check if in Vercel Serverless or AWS Lambda read-only environment
    if os.getenv("VERCEL") or os.getenv("AWS_LAMBDA_FUNCTION_NAME"):
        tmp_db = "/tmp/mindcare.db"
        if os.path.exists(DEFAULT_DB_FILE):
            try:
                import shutil
                if not os.path.exists(tmp_db) or os.path.getsize(DEFAULT_DB_FILE) != os.path.getsize(tmp_db) or os.path.getmtime(DEFAULT_DB_FILE) > os.path.getmtime(tmp_db):
                    shutil.copy2(DEFAULT_DB_FILE, tmp_db)
            except Exception as e:
                print(f"Warning: Failed to copy SQLite DB to /tmp: {e}")
        if os.path.exists(tmp_db):
            return f"sqlite:///{tmp_db}"
            
    return f"sqlite:///{DEFAULT_DB_FILE}"

class Settings(BaseSettings):
    PROJECT_NAME: str = "Jajabor MindCare Intelligence"
    PROJECT_SUBTITLE: str = "AI-Powered Mental Health Early Identification & Service Planning Platform"
    PROJECT_VERSION: str = "1.0.0"
    CHALLENGE_ID: str = "NESFIC-D-29"
    ORGANIZATION: str = "Jajabor AI, Guwahati, Assam, India"
    TARGET_DEPT: str = "Proposed for: National Health Mission, Assam (Challenge NESFIC-D-29 | Administrative Demonstration Prototype)"
    API_V1_STR: str = "/api/v1"
    
    SECRET_KEY: str = os.getenv("SECRET_KEY", "jajabor-mindcare-secret-key-nesfic-2026-production-grade")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    DATABASE_URL: str = get_database_url()
    
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "*"
    ]
    
    DEMO_MODE: bool = True
    DATA_DISCLAIMER: str = "SYNTHETIC DEMONSTRATION DATA — NOT ACTUAL PATIENT OR GOVERNMENT DATA. Developed by Jajabor AI, Guwahati, as an independent technology prototype for NESFIC-D-29. Not an official government application."
    
    PILOT_DISTRICTS: List[str] = ["Kamrup Metro", "Barpeta"]

    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env")

settings = Settings()
