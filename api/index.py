import os
import sys

# Ensure backend root is in sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

# Import the existing FastAPI application
from app.main import app

# Add a healthcheck / landing endpoint for direct /api checks
@app.get("/api")
def vercel_api_root():
    return {
        "status": "online",
        "service": "Jajabor MindCare Intelligence API",
        "version": "1.0.0",
        "platform": "Vercel Serverless ASGI",
        "challenge": "NESFIC-D-29",
        "client": "National Health Mission, Assam",
        "organization": "Jajabor AI, Guwahati, Assam",
        "disclaimer": "AI-assisted decision-support system. Synthetic demonstration data."
    }
