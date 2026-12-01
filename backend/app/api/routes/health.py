"""GET /health: is the service alive, and can it reach the database?

Hosting platforms (Render, Railway) call this to decide if a deploy succeeded.
It always returns 200 if the web server runs, and reports the DB separately,
so a database blip doesn't make the platform kill a healthy server.
"""

from fastapi import APIRouter
from sqlalchemy import text

from app.core.config import settings
from app.db.session import DbSession
from app.schemas.health import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
async def health(db: DbSession) -> HealthResponse:
    try:
        await db.execute(text("SELECT 1"))
        database = "ok"
    except Exception:
        database = "unavailable"
    return HealthResponse(status="ok", version=settings.version, database=database)
