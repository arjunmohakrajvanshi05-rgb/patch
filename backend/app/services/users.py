from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth import CurrentUser
from app.models import User


async def get_or_create_user(db: AsyncSession, current: CurrentUser) -> User:
    """Return our copy of the logged-in user, creating it on their first visit.

    Also keeps the email in sync if they changed it in Supabase.
    """
    user = await db.get(User, current.id)
    if user is None:
        user = User(id=current.id, email=current.email)
        db.add(user)
        await db.commit()
        await db.refresh(user)  # load server-generated values like created_at
    elif user.email != current.email:
        user.email = current.email
        await db.commit()
    return user
