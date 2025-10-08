# KEAN Spaceship - Rate Limiting Middleware
# Based on SECURITY-HEADERS-CONFIG.md

from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from fastapi import Request, Response
from fastapi.responses import JSONResponse
import time
import os


# Initialize limiter
# Use Redis in production: "redis://localhost:6379"
storage_uri = os.getenv("REDIS_URL", "memory://")

limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["100/minute"],
    storage_uri=storage_uri,
    strategy="fixed-window"
)


def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded) -> Response:
    """
    Custom 429 response with structured JSON
    
    Includes:
    - Error code
    - Human-readable message
    - Retry-After header
    - Request ID for support
    """
    
    return JSONResponse(
        status_code=429,
        content={
            "error": "rate_limit_exceeded",
            "message": "Too many requests. Please try again later.",
            "retry_after": 60,  # seconds
            "request_id": getattr(request.state, "request_id", None)
        },
        headers={
            "Retry-After": "60",
            "X-RateLimit-Limit": "60",
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": str(int(time.time()) + 60)
        }
    )


def setup_rate_limiting(app):
    """Configure rate limiting - call from main.py"""
    
    app.state.limiter = limiter
    app.add_middleware(SlowAPIMiddleware)
    app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)
    
    return limiter


# Usage in routes:
# from api.middleware.rate_limit import limiter
# from fastapi import Request
#
# @router.post("/auth/token")
# @limiter.limit("5/minute")
# async def login(request: Request, ...):
#     ...

