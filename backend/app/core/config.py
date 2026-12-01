"""App configuration, read from environment variables (or backend/.env).

WHY: secrets and per-environment values (database URL, keys) must never be
hard-coded. pydantic-settings reads them, converts types, and fails loudly at
startup if something required is malformed, instead of failing mid-request later.
"""

from functools import cached_property

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "PATCH API"
    version: str = "0.1.0"
    environment: str = "development"

    database_url: str = "postgresql+asyncpg://patch:patch@localhost:5432/patch"

    supabase_url: str = ""
    supabase_jwt_secret: str = ""

    cors_origins: str = "http://localhost:3000"

    @field_validator("database_url")
    @classmethod
    def use_async_driver(cls, v: str) -> str:
        # Supabase/Render hand out "postgresql://..." URLs. SQLAlchemy needs to be
        # told which driver to use, so we rewrite it to the async asyncpg driver.
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                return "postgresql+asyncpg://" + v[len(prefix) :]
        return v

    @field_validator("supabase_url")
    @classmethod
    def strip_trailing_slash(cls, v: str) -> str:
        return v.rstrip("/")

    @cached_property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def supabase_issuer(self) -> str:
        # Every Supabase token says who issued it ("iss" claim). We check it.
        return f"{self.supabase_url}/auth/v1"

    @property
    def supabase_jwks_url(self) -> str:
        # Public keys used to check token signatures (JWKS = JSON Web Key Set).
        return f"{self.supabase_url}/auth/v1/.well-known/jwks.json"


settings = Settings()
