# KEAN Spaceship - Auth API Integration Tests
# Based on TESTING-SETUP-GUIDE.md

import pytest
from httpx import AsyncClient
from api.main import app

BASE_URL = "http://test"


@pytest.mark.asyncio
async def test_register_user_success():
    """Test successful user registration"""
    async with AsyncClient(app=app, base_url=BASE_URL) as client:
        response = await client.post("/auth/register", json={
            "entrepreneur_id": f"TEST{int(time.time())}",
            "company_name": "Test GmbH",
            "email": f"test{int(time.time())}@example.com",
            "password": "SecurePass123!",
            "country": "DE"
        })
    
    assert response.status_code == 201
    data = response.json()
    
    assert "id" in data
    assert "email" in data
    assert "password" not in data  # Never return password!
    assert data["entrepreneur_id"].startswith("TEST")


@pytest.mark.asyncio
async def test_register_duplicate_email_fails():
    """Test duplicate email rejection"""
    email = f"duplicate{int(time.time())}@example.com"
    
    async with AsyncClient(app=app, base_url=BASE_URL) as client:
        # First registration
        response1 = await client.post("/auth/register", json={
            "entrepreneur_id": f"TEST{int(time.time())}",
            "company_name": "Test GmbH",
            "email": email,
            "password": "SecurePass123!",
            "country": "DE"
        })
        
        assert response1.status_code == 201
        
        # Second registration with same email
        response2 = await client.post("/auth/register", json={
            "entrepreneur_id": f"TEST{int(time.time())+1}",
            "company_name": "Test2 GmbH",
            "email": email,
            "password": "SecurePass123!",
            "country": "DE"
        })
        
        assert response2.status_code == 409  # Conflict
        assert "already exists" in response2.json()["message"].lower()


@pytest.mark.asyncio
async def test_login_success():
    """Test successful login"""
    entrepreneur_id = f"LOGIN{int(time.time())}"
    password = "LoginTest123!"
    
    async with AsyncClient(app=app, base_url=BASE_URL) as client:
        # Register first
        await client.post("/auth/register", json={
            "entrepreneur_id": entrepreneur_id,
            "company_name": "Login Test GmbH",
            "email": f"{entrepreneur_id.lower()}@example.com",
            "password": password,
            "country": "DE"
        })
        
        # Login
        response = await client.post("/auth/token", data={
            "username": entrepreneur_id,
            "password": password
        })
    
    assert response.status_code == 200
    data = response.json()
    
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert len(data["access_token"]) > 50  # JWT tokens are long


@pytest.mark.asyncio
async def test_login_invalid_credentials():
    """Test login with wrong password"""
    async with AsyncClient(app=app, base_url=BASE_URL) as client:
        response = await client.post("/auth/token", data={
            "username": "nonexistent",
            "password": "WrongPassword123!"
        })
    
    assert response.status_code == 401
    assert "incorrect" in response.json()["message"].lower()


@pytest.mark.asyncio
async def test_rate_limiting_login():
    """Test rate limiting on login endpoint (5/minute)"""
    async with AsyncClient(app=app, base_url=BASE_URL) as client:
        responses = []
        
        # Make 6 requests (limit is 5/minute)
        for i in range(6):
            response = await client.post("/auth/token", data={
                "username": "test",
                "password": "wrong"
            })
            responses.append(response)
        
        # Last request should be rate-limited
        assert responses[-1].status_code == 429
        
        data = responses[-1].json()
        assert data["error"] == "rate_limit_exceeded"
        assert "retry_after" in data
        
        # Check headers
        assert "Retry-After" in responses[-1].headers


@pytest.mark.asyncio
async def test_protected_endpoint_requires_auth():
    """Test that protected endpoints return 401 without token"""
    async with AsyncClient(app=app, base_url=BASE_URL) as client:
        response = await client.get("/vendor/products")
    
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_protected_endpoint_with_valid_token():
    """Test protected endpoint with valid JWT"""
    # First, register and login
    entrepreneur_id = f"AUTH{int(time.time())}"
    password = "AuthTest123!"
    
    async with AsyncClient(app=app, base_url=BASE_URL) as client:
        # Register
        await client.post("/auth/register", json={
            "entrepreneur_id": entrepreneur_id,
            "company_name": "Auth Test GmbH",
            "email": f"{entrepreneur_id.lower()}@example.com",
            "password": password,
            "country": "DE"
        })
        
        # Login
        login_response = await client.post("/auth/token", data={
            "username": entrepreneur_id,
            "password": password
        })
        
        token = login_response.json()["access_token"]
        
        # Access protected endpoint
        response = await client.get(
            "/vendor/products",
            headers={"Authorization": f"Bearer {token}"}
        )
    
    assert response.status_code == 200


import time

