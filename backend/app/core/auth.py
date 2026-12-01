"""Who is calling? Verifies the Supabase JWT sent in `Authorization: Bearer <token>`.

HOW IT WORKS
  1. The user logs in through Supabase (in the frontend). Supabase gives them a JWT:
     a signed JSON blob like {"sub": "<user id>", "email": "...", "exp": ...}.
  2. The frontend sends that JWT to us with every request.
  3. We check the SIGNATURE. Only Supabase holds the private key, so a valid
     signature proves Supabase issued the token and nobody edited it.
  4. We also check it hasn't expired (exp), is meant for us (aud) and came from
     our Supabase project (iss).
  We never see the user's password. Supabase handles that.

TWO SIGNING STYLES
  - New Supabase projects: asymmetric keys (ES256/RS256). We download Supabase's
    PUBLIC keys from its JWKS URL and verify with them. Nothing secret to store.
  - Older projects: one shared secret (HS256), set as SUPABASE_JWT_SECRET.

WHAT IF IT FAILS?  Any problem means 401 Unauthorized, with no details leaked.
"""

from dataclasses import dataclass
from functools import lru_cache
from typing import Annotated
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import settings

# auto_error=False lets us return our own clean 401 instead of FastAPI's 403.
bearer_scheme = HTTPBearer(auto_error=False)

ASYMMETRIC_ALGORITHMS = ["ES256", "RS256"]


@dataclass(frozen=True)
class CurrentUser:
    id: UUID
    email: str | None


@lru_cache
def _jwks_client() -> jwt.PyJWKClient:
    # PyJWKClient downloads the key set once and caches it, so we don't hit
    # Supabase on every request.
    return jwt.PyJWKClient(settings.supabase_jwks_url, cache_keys=True)


def _unauthorized(detail: str = "Invalid or missing credentials") -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def decode_token(token: str) -> dict:
    """Verify a Supabase JWT and return its claims. Raises jwt exceptions if invalid."""
    header = jwt.get_unverified_header(token)
    common = {
        "audience": "authenticated",
        "issuer": settings.supabase_issuer,
        "options": {"require": ["exp", "sub"]},
    }

    if header.get("alg") == "HS256":
        if not settings.supabase_jwt_secret:
            raise jwt.InvalidTokenError("HS256 token but SUPABASE_JWT_SECRET is not set")
        return jwt.decode(token, settings.supabase_jwt_secret, algorithms=["HS256"], **common)

    signing_key = _jwks_client().get_signing_key_from_jwt(token)
    return jwt.decode(token, signing_key.key, algorithms=ASYMMETRIC_ALGORITHMS, **common)


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
) -> CurrentUser:
    """FastAPI dependency: add `user: CurrentUserDep` to a route to require login.

    It's a plain `def` (not async) on purpose: fetching the JWKS is a blocking
    network call, and FastAPI runs sync dependencies in a thread pool so they
    don't freeze the server.
    """
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise _unauthorized()
    try:
        claims = decode_token(credentials.credentials)
        return CurrentUser(id=UUID(claims["sub"]), email=claims.get("email"))
    except (jwt.PyJWTError, ValueError, KeyError) as exc:
        raise _unauthorized() from exc


CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]
