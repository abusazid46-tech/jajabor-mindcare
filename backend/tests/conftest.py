import sys
import os
import pytest
from fastapi.testclient import TestClient

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
from app.core.database import SessionLocal
from app.models.user import User

@pytest.fixture(scope="session")
def client():
    return TestClient(app)

@pytest.fixture(scope="session")
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@pytest.fixture(scope="session")
def state_admin_token(client):
    res = client.post("/api/v1/auth/login", json={
        "email": "state.admin@nhm.assam.gov.in",
        "password": "Mindcare@2026"
    })
    assert res.status_code == 200
    return res.json()["access_token"]

@pytest.fixture(scope="session")
def kamrup_manager_token(client):
    res = client.post("/api/v1/auth/login", json={
        "email": "kamrup.manager@nhm.assam.gov.in",
        "password": "Mindcare@2026"
    })
    assert res.status_code == 200
    return res.json()["access_token"]

@pytest.fixture(scope="session")
def counsellor_token(client):
    res = client.post("/api/v1/auth/login", json={
        "email": "counsellor.gmch@nhm.assam.gov.in",
        "password": "Mindcare@2026"
    })
    assert res.status_code == 200
    return res.json()["access_token"]

@pytest.fixture(scope="session")
def data_analyst_token(client):
    res = client.post("/api/v1/auth/login", json={
        "email": "data.analyst@nhm.assam.gov.in",
        "password": "Mindcare@2026"
    })
    assert res.status_code == 200
    return res.json()["access_token"]

