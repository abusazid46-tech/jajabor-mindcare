import os
import sys
from starlette.types import ASGIApp, Scope, Receive, Send

# Add backend directory to sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

# Import the existing FastAPI application
from app.main import app

class EnsureApiPrefixMiddleware:
    """
    Ensures routes match whether Vercel passes the request with or without the /api prefix.
    """
    def __init__(self, app: ASGIApp):
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] == "http":
            path = scope.get("path", "")
            if not path.startswith("/api"):
                scope["path"] = "/api" + path
        await self.app(scope, receive, send)

app.add_middleware(EnsureApiPrefixMiddleware)

@app.api_route("/api", methods=["GET"])
@app.api_route("/api/", methods=["GET"])
def vercel_root():
    return {
        "status": "online",
        "service": "Jajabor MindCare Intelligence API",
        "version": "1.0.0",
        "platform": "Vercel Serverless ASGI",
        "challenge": "NESFIC-D-29 | Administrative Demonstration Prototype",
        "proposed_for": "National Health Mission, Assam",
        "organization": "Jajabor AI, Guwahati, Assam",
        "disclaimer": "Developed by Jajabor AI, Guwahati, as an independent technology prototype for NESFIC-D-29. Not an official government application."
    }
