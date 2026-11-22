def test_login_success(client):
    res = client.post("/api/v1/auth/login", json={
        "email": "state.admin@nhm.assam.gov.in",
        "password": "Mindcare@2026"
    })
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["role"] == "state_admin"

def test_login_invalid_password(client):
    res = client.post("/api/v1/auth/login", json={
        "email": "state.admin@nhm.assam.gov.in",
        "password": "WrongPassword!"
    })
    assert res.status_code == 401

def test_rbac_district_manager_scoping(client, kamrup_manager_token):
    # Kamrup manager requesting Kamrup data -> 200
    res_ok = client.get(
        "/api/v1/dashboard/metrics?district=Kamrup%20Metro",
        headers={"Authorization": f"Bearer {kamrup_manager_token}"}
    )
    assert res_ok.status_code == 200

    # Kamrup manager requesting Barpeta data -> 403 Forbidden
    res_forbidden = client.get(
        "/api/v1/dashboard/metrics?district=Barpeta",
        headers={"Authorization": f"Bearer {kamrup_manager_token}"}
    )
    assert res_forbidden.status_code == 403

def test_rbac_state_admin_statewide_access(client, state_admin_token):
    # State admin can query any district
    res_km = client.get(
        "/api/v1/dashboard/metrics?district=Kamrup%20Metro",
        headers={"Authorization": f"Bearer {state_admin_token}"}
    )
    assert res_km.status_code == 200

    res_bp = client.get(
        "/api/v1/dashboard/metrics?district=Barpeta",
        headers={"Authorization": f"Bearer {state_admin_token}"}
    )
    assert res_bp.status_code == 200

def test_rbac_user_management_restricted(client, counsellor_token):
    # Counsellor should NOT have access to user management
    res = client.get(
        "/api/v1/users/",
        headers={"Authorization": f"Bearer {counsellor_token}"}
    )
    assert res.status_code == 403

