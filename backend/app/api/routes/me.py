"""GET /api/me: returns the logged-in user's record.

The first authenticated endpoint. Requiring `CurrentUserDep` in the signature is
all it takes: FastAPI runs get_current_user first, and if the token is bad the
request stops with 401 before this function body ever runs.
"""

from fastapi import APIRouter

from app.core.auth import CurrentUserDep
from app.db.session import DbSession
from app.schemas.user import UserOut
from app.services.users import get_or_create_user

router = APIRouter(prefix="/api", tags=["users"])


@router.get("/me", response_model=UserOut)
async def read_me(current: CurrentUserDep, db: DbSession) -> UserOut:
    user = await get_or_create_user(db, current)
    return UserOut.model_validate(user)
