import os
import sys

# Ensure backend root is in sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

# Import the existing FastAPI application
from app.main import app
from starlette.responses import JSONResponse

# Add debug / path reflection endpoint
@app.api_route("/api/debug", methods=["GET", "POST"])
@app.api_route("/debug", methods=["GET", "POST"])
def vercel_debug(request: None = None):
    routes = [getattr(r, "path", str(r)) for r in app.routes]
    return {
        "status": "online",
        "service": "Jajabor MindCare Intelligence API",
        "routes_count": len(routes),
        "sample_routes": routes[:15]
    }

@app.api_route("/api", methods=["GET"])
@app.api_route("/", methods=["GET"])
def vercel_root():
    return {
        "status": "online",
        "service": "Jajabor MindCare Intelligence API",
        "version": "1.0.0",
        "platform": "Vercel Serverless ASGI",
        "challenge": "NESFIC-D-29"
    }
