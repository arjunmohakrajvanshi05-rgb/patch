"""Auth tests: the "happy path" plus every way a token can be wrong.

Notice these mirror real API failures PATCH will diagnose later
(wrong scheme, expired token, wrong audience...).
"""

import uuid

from tests.conftest import make_token


def auth(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_me_creates_user_on_first_call(client):
    user_id = str(uuid.uuid4())
    res = client.get("/api/me", headers=auth(make_token(sub=user_id, email="a@b.com")))
    assert res.status_code == 200
    assert res.json()["id"] == user_id
    assert res.json()["email"] == "a@b.com"


def test_me_is_idempotent_and_syncs_email(client):
    user_id = str(uuid.uuid4())
    first = client.get("/api/me", headers=auth(make_token(sub=user_id, email="old@b.com")))
    second = client.get("/api/me", headers=auth(make_token(sub=user_id, email="new@b.com")))
    assert first.json()["created_at"] == second.json()["created_at"]
    assert second.json()["email"] == "new@b.com"


def test_missing_token_is_401(client):
    assert client.get("/api/me").status_code == 401


def test_wrong_scheme_is_401(client):
    # The exact bug from the PATCH brief: "Token" instead of "Bearer".
    res = client.get("/api/me", headers={"Authorization": f"Token {make_token()}"})
    assert res.status_code == 401


def test_expired_token_is_401(client):
    assert client.get("/api/me", headers=auth(make_token(expires_in=-10))).status_code == 401


def test_wrong_signature_is_401(client):
    forged = make_token(secret="some-other-secret-that-is-32-chars-long")
    assert client.get("/api/me", headers=auth(forged)).status_code == 401


def test_wrong_audience_is_401(client):
    assert client.get("/api/me", headers=auth(make_token(aud="someone-else"))).status_code == 401


def test_wrong_issuer_is_401(client):
    token = make_token(iss="https://evil.supabase.co/auth/v1")
    assert client.get("/api/me", headers=auth(token)).status_code == 401


def test_garbage_token_is_401(client):
    assert client.get("/api/me", headers=auth("not-a-jwt")).status_code == 401
