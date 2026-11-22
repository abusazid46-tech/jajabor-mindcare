from typing import Generator, Optional, List
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.core.security import decode_access_token
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

def get_db() -> Generator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(
    db: Session = Depends(get_db),
    token: str = Depends(oauth2_scheme)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials or session expired.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
    email: str = payload.get("sub")
    if email is None:
        raise credentials_exception
    
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user account."
        )
    return user

def require_roles(allowed_roles: List[str]):
    """
    Enforces server-side Role-Based Access Control (RBAC).
    Allowed roles can include:
    - state_admin
    - district_manager
    - counsellor
    - data_analyst
    - system_admin
    """
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access forbidden: User role '{current_user.role}' lacks sufficient privileges for this operation."
            )
        return current_user
    return role_checker

def verify_district_access(user: User, requested_district: Optional[str]) -> Optional[str]:
    """
    If user is a District Programme Manager, enforces that they cannot access other districts.
    State administrators, data analysts and system admins have statewide scope.
    """
    if user.role == "district_manager" and user.district:
        if requested_district and requested_district != user.district:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"District Programme Managers can only access records for their assigned district ({user.district})."
            )
        return user.district
    return requested_district

