# KEAN Spaceship - Security Middleware
# Based on SECURITY-HEADERS-CONFIG.md

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
import time
import uuid
import os


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add OWASP-recommended security headers to all responses"""
    
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        
        # HSTS - Force HTTPS
        response.headers["Strict-Transport-Security"] = (
            "max-age=31536000; includeSubDomains; preload"
        )
        
        # Prevent MIME sniffing
        response.headers["X-Content-Type-Options"] = "nosniff"
        
        # Prevent clickjacking
        response.headers["X-Frame-Options"] = "DENY"
        
        # XSS Protection (legacy browsers)
        response.headers["X-XSS-Protection"] = "1; mode=block"
        
        # Referrer Policy
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        # CSP for API (strict - no content rendering)
        response.headers["Content-Security-Policy"] = (
            "default-src 'none'; frame-ancestors 'none'"
        )
        
        # Permissions Policy (deny all)
        response.headers["Permissions-Policy"] = (
            "geolocation=(), microphone=(), camera=(), payment=()"
        )
        
        # API Version
        response.headers["X-API-Version"] = "2.0.0"
        
        # Request ID (for tracking)
        if hasattr(request.state, "request_id"):
            response.headers["X-Request-ID"] = request.state.request_id
        
        return response


class RequestIDMiddleware(BaseHTTPMiddleware):
    """Add unique request ID to all requests"""
    
    async def dispatch(self, request: Request, call_next):
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id
        
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        
        return response


class PerformanceMiddleware(BaseHTTPMiddleware):
    """Add performance timing headers"""
    
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        response = await call_next(request)
        
        process_time = (time.time() - start_time) * 1000
        response.headers["X-Process-Time"] = f"{process_time:.2f}ms"
        
        return response


def setup_security(app):
    """Configure all security middleware - call from main.py"""
    
    # Order matters! First added = outermost
    
    # 1. Request ID (first - needed by others)
    app.add_middleware(RequestIDMiddleware)
    
    # 2. Performance timing
    app.add_middleware(PerformanceMiddleware)
    
    # 3. Security headers
    app.add_middleware(SecurityHeadersMiddleware)
    
    # 4. Gzip compression
    from fastapi.middleware.gzip import GZipMiddleware
    app.add_middleware(GZipMiddleware, minimum_size=1000)
    
    # 5. Trusted hosts (Production only)
    if os.getenv("ENVIRONMENT") == "production":
        from fastapi.middleware.trustedhost import TrustedHostMiddleware
        app.add_middleware(
            TrustedHostMiddleware,
            allowed_hosts=[
                "kean-api.onrender.com",
                "api.kean.example",
                "localhost"
            ]
        )
    
    # 6. CORS
    from fastapi.middleware.cors import CORSMiddleware
    
    origins_prod = [
        "https://kean-spaceship.pages.dev",
        "https://kean.example",
        "https://www.kean.example"
    ]
    
    origins_dev = [
        "http://localhost:3000",
        "http://localhost:8501",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:8501"
    ]
    
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins_prod if os.getenv("ENVIRONMENT") == "production" else origins_dev,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allow_headers=["*"],
        expose_headers=["X-Request-ID", "X-Process-Time", "X-API-Version"],
        max_age=3600
    )

