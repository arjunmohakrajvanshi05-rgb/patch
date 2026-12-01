"""Database models (tables as Python classes).

Import every model here so Alembic can see all tables when it generates migrations.
"""

from app.models.base import Base
from app.models.user import User

__all__ = ["Base", "User"]
