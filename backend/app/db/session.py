"""Database connection setup.

- The ENGINE manages a pool of open connections to Postgres (opening one is slow,
  so we reuse them).
- A SESSION is one unit of work: you load/add objects, then commit.
- `get_db` is a FastAPI dependency: each request gets its own session, which is
  closed automatically when the request finishes, even if it crashed.
"""

from collections.abc import AsyncIterator
from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import settings

# pool_pre_ping: test each connection before using it, so a DB restart
# doesn't cause "connection closed" errors.
engine = create_async_engine(settings.database_url, pool_pre_ping=True)

SessionLocal = async_sessionmaker(engine, expire_on_commit=False)


async def get_db() -> AsyncIterator[AsyncSession]:
    async with SessionLocal() as session:
        yield session


DbSession = Annotated[AsyncSession, Depends(get_db)]
