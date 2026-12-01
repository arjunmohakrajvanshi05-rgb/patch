"""Shared test setup (pytest loads conftest.py automatically).

Tests must not depend on your real Postgres or Supabase:
  - The database is swapped for a temporary SQLite file.
  - Auth uses HS256 tokens signed with a fake secret, which we create ourselves.
This makes tests fast, repeatable, and runnable in CI with zero setup.
"""

import asyncio
import time
import uuid
from collections.abc import AsyncIterator, Iterator

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.core.config import settings
from app.db.session import get_db
from app.main import app
from app.models import Base

TEST_SECRET = "test-secret-at-least-32-characters-long!!"
TEST_SUPABASE_URL = "https://test-project.supabase.co"


@pytest.fixture(autouse=True)
def fake_supabase(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "supabase_url", TEST_SUPABASE_URL)
    monkeypatch.setattr(settings, "supabase_jwt_secret", TEST_SECRET)


@pytest.fixture
def client(tmp_path) -> Iterator[TestClient]:
    # NullPool = open a fresh connection each time instead of reusing them. Tests set up
    # the DB in one event loop and the app runs in another; pooled connections can't hop.
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'test.db'}", poolclass=NullPool)

    async def create_tables() -> None:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)

    asyncio.run(create_tables())
    TestSession = async_sessionmaker(engine, expire_on_commit=False)

    async def override_get_db() -> AsyncIterator[AsyncSession]:
        async with TestSession() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
    asyncio.run(engine.dispose())


def make_token(
    sub: str | None = None,
    email: str = "dev@example.com",
    expires_in: int = 3600,
    secret: str = TEST_SECRET,
    **overrides,
) -> str:
    """Build a token shaped like a real Supabase access token."""
    now = int(time.time())
    claims = {
        "sub": sub or str(uuid.uuid4()),
        "email": email,
        "aud": "authenticated",
        "iss": f"{TEST_SUPABASE_URL}/auth/v1",
        "iat": now,
        "exp": now + expires_in,
        "role": "authenticated",
        **overrides,
    }
    return jwt.encode(claims, secret, algorithm="HS256")
