"""The `users` table.

Supabase owns the real account (email, password hash) in its own `auth` schema.
We keep a small copy here, keyed by the SAME id, so our own tables (projects,
specs, debug sessions...) can point at a user with a normal foreign key.
The row is created the first time a user calls the API (see services/users.py).
"""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, String, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True)  # = Supabase user id
    email: Mapped[str | None] = mapped_column(String(320))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
