from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import Base, engine
from app.api import (
    auth,
    users,
    dashboard,
    districts,
    alerts,
    outreach,
    referrals,
    ingestion,
    assistant,
    reports,
    audit,
    settings as settings_api
)

# Initialize database schema on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=(
        f"{settings.PROJECT_SUBTITLE}\n\n"
        f"**Challenge:** {settings.CHALLENGE_ID} | **Client:** {settings.TARGET_DEPT}\n\n"
        f"**Organization:** {settings.ORGANIZATION}\n\n"
        f"**IMPORTANT NOTICE:** {settings.DATA_DISCLAIMER}\n"
        "This platform is an AI-assisted decision-support system for public health administration. "
        "It does not perform clinical diagnosis, psychological assessment, or automated prescribing."
    ),
    version=settings.PROJECT_VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
)

# CORS Middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers under /api/v1
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(users.router, prefix=settings.API_V1_STR)
app.include_router(dashboard.router, prefix=settings.API_V1_STR)
app.include_router(districts.router, prefix=settings.API_V1_STR)
app.include_router(alerts.router, prefix=settings.API_V1_STR)
app.include_router(outreach.router, prefix=settings.API_V1_STR)
app.include_router(referrals.router, prefix=settings.API_V1_STR)
app.include_router(ingestion.router, prefix=settings.API_V1_STR)
app.include_router(assistant.router, prefix=settings.API_V1_STR)
app.include_router(reports.router, prefix=settings.API_V1_STR)
app.include_router(audit.router, prefix=settings.API_V1_STR)
app.include_router(settings_api.router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.PROJECT_VERSION,
        "disclaimer": settings.DATA_DISCLAIMER
    }

@app.get("/", tags=["Root"])
def root():
    return {
        "project": settings.PROJECT_NAME,
        "subtitle": settings.PROJECT_SUBTITLE,
        "organization": settings.ORGANIZATION,
        "target_department": settings.TARGET_DEPT,
        "challenge_id": settings.CHALLENGE_ID,
        "api_documentation": f"{settings.API_V1_STR}/docs",
        "disclaimer": settings.DATA_DISCLAIMER
    }

