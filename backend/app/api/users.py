from typing import List, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_password_hash
from app.core.audit import record_audit
from app.models.user import User
from app.schemas.auth import UserCreate, UserUpdate, UserResponse
from app.api.deps import require_roles, get_current_user

router = APIRouter(prefix="/users", tags=["User Management"])

@router.get("/", response_model=List[UserResponse])
def list_users(
    skip: int = 0,
    limit: int = 50,
    role: Optional[str] = None,
    current_user: User = Depends(require_roles(["system_admin", "state_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    return query.offset(skip).limit(limit).all()

@router.post("/", response_model=UserResponse)
def create_user(
    user_in: UserCreate,
    request: Request,
    current_user: User = Depends(require_roles(["system_admin", "state_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )
    
    new_user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(user_in.password),
        role=user_in.role,
        district=user_in.district,
        is_active=user_in.is_active
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="USER_CREATE",
        resource_type="User",
        resource_id=str(new_user.id),
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Created user {new_user.email} with role {new_user.role} and district {new_user.district}"
    )

    return new_user

@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user_in: UserUpdate,
    request: Request,
    current_user: User = Depends(require_roles(["system_admin", "state_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if user_in.full_name is not None:
        user.full_name = user_in.full_name
    if user_in.role is not None:
        user.role = user_in.role
    if user_in.district is not None:
        user.district = user_in.district
    if user_in.is_active is not None:
        user.is_active = user_in.is_active
    if user_in.password is not None and user_in.password.strip():
        user.hashed_password = get_password_hash(user_in.password)

    db.commit()
    db.refresh(user)

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="USER_UPDATE",
        resource_type="User",
        resource_id=str(user.id),
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Updated settings for user {user.email}"
    )

    return user

@router.post("/{user_id}/toggle-active", response_model=UserResponse)
def toggle_user_active(
    user_id: int,
    request: Request,
    current_user: User = Depends(require_roles(["system_admin", "state_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate your own active administrative session.")

    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)

    action_label = "USER_ACTIVATE" if user.is_active else "USER_DEACTIVATE"
    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action=action_label,
        resource_type="User",
        resource_id=str(user.id),
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Status changed to {'Active' if user.is_active else 'Deactivated'} for user {user.email}"
    )

    return user

@router.post("/{user_id}/reset-password")
def reset_user_password(
    user_id: int,
    payload: dict,
    request: Request,
    current_user: User = Depends(require_roles(["system_admin", "state_admin"])),
    db: Session = Depends(get_db)
) -> Any:
    new_password = payload.get("new_password", "").strip()
    if not new_password or len(new_password) < 8:
        raise HTTPException(status_code=400, detail="New password must be at least 8 characters long.")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    user.hashed_password = get_password_hash(new_password)
    db.commit()

    record_audit(
        db=db,
        user_email=current_user.email,
        user_role=current_user.role,
        action="USER_PASSWORD_RESET",
        resource_type="User",
        resource_id=str(user.id),
        user_id=current_user.id,
        ip_address=request.client.host if request.client else "127.0.0.1",
        details=f"Administrative password reset performed for user {user.email}"
    )

    return {"message": "Password reset successfully", "user_id": user.id, "email": user.email}


