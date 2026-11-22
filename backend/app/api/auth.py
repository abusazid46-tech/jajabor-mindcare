from datetime import timedelta
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.core.security import verify_password, create_access_token
from app.core.audit import record_audit
from app.models.user import User
from app.schemas.auth import LoginRequest, Token, UserResponse
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

LEGACY_EMAIL_MAP = {
    "state.admin@nhm.assam.gov.in": "state.admin.demo@example.org",
    "kamrup.manager@nhm.assam.gov.in": "kamrup.manager.demo@example.org",
    "barpeta.manager@nhm.assam.gov.in": "barpeta.manager.demo@example.org",
    "counsellor.gmch@nhm.assam.gov.in": "counsellor.demo@example.org",
    "data.analyst@nhm.assam.gov.in": "data.analyst.demo@example.org",
    "system.admin@nhm.assam.gov.in": "system.admin.demo@example.org",
}

@router.post("/login", response_model=Token)
def login(
    login_data: LoginRequest,
    request: Request,
    db: Session = Depends(get_db)
) -> Any:
    """
    Authenticate user and return JWT access token with role and district context.
    Audited for governance and security compliance.
    """
    email_query = login_data.email.strip().lower()
    mapped_email = LEGACY_EMAIL_MAP.get(email_query, email_query)
    user = db.query(User).filter((User.email == email_query) | (User.email == mapped_email)).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        # Record failed attempt if user exists
        if user:
            record_audit(
                db=db,
                user_email=login_data.email,
                user_role="unknown",
                action="FAILED_LOGIN_ATTEMPT",
                resource_type="User",
                resource_id=str(user.id),
                ip_address=request.client.host if request.client else "127.0.0.1",
                details="Invalid password provided."
            )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Please contact system administrator."
        )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        subject=user.email,
        expires_delta=access_token_expires,
        role=user.role
    )

    # Record successful login audit
    record_audit(
        db=db,
        user_email=user.email,
        user_role=user.role,
        action="LOGIN",
        resource_type="User",
        resource_id=str(user.id),
        user_id=user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Successful authentication for {user.full_name} ({user.role})"
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Returns profile information for the authenticated user.
    """
    return current_user

