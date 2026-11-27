"""
Supabase auth for the API.

The frontend attaches the Supabase access token as `Authorization: Bearer <token>`.
We verify it here and return the user id (`sub` claim) so each request is scoped
to the logged-in user.

Supabase can sign access tokens two ways:
  * ES256/RS256 (asymmetric "JWT signing keys" — the default for new projects).
    These are verified against the project's public JWKS.
  * HS256 (the legacy shared "JWT secret"). Verified with SUPABASE_JWT_SECRET.

We pick the verification path from the token's own `alg` header, so both work.
"""

import os

import jwt
from jwt import PyJWKClient
from fastapi import Header, HTTPException

JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")
SUPABASE_URL = os.getenv("SUPABASE_URL")

# Supabase signs user access tokens with this audience.
JWT_AUDIENCE = "authenticated"

# Lazily-built JWKS client for asymmetric tokens. PyJWKClient fetches the
# project's public keys once and caches them (refetching on an unknown `kid`).
_jwks_client = None


def _get_jwks_client():
    global _jwks_client

    if _jwks_client is None:
        if not SUPABASE_URL:
            raise HTTPException(
                status_code=500,
                detail="Auth is not configured on the server (missing SUPABASE_URL)."
            )

        _jwks_client = PyJWKClient(
            f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json"
        )

    return _jwks_client


def get_current_user_id(authorization: str = Header(default="")) -> str:
    """
    FastAPI dependency: verify the bearer token and return the Supabase user id.

    Raises 401 if the token is missing, malformed, expired, or invalid.
    """

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Missing or invalid Authorization header"
        )

    token = authorization.split(" ", 1)[1].strip()

    # Read the (unverified) header to decide how the token was signed.
    try:
        alg = jwt.get_unverified_header(token).get("alg", "")
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session token"
        )

    try:
        if alg == "HS256":
            # Legacy shared-secret tokens.
            if not JWT_SECRET:
                raise HTTPException(
                    status_code=500,
                    detail="Auth is not configured on the server (missing SUPABASE_JWT_SECRET)."
                )

            payload = jwt.decode(
                token,
                JWT_SECRET,
                algorithms=["HS256"],
                audience=JWT_AUDIENCE,
            )
        else:
            # Asymmetric tokens (ES256/RS256) — verify against the project JWKS.
            signing_key = _get_jwks_client().get_signing_key_from_jwt(token)

            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=[alg],
                audience=JWT_AUDIENCE,
            )
    except HTTPException:
        raise
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session token"
        )

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Token does not identify a user"
        )

    return user_id
