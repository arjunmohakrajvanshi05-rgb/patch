"""Entry point of the backend. Run with:  uv run uvicorn app.main:app --reload

`app.main:app` means "in the module app/main.py, the variable named app".
Uvicorn is the server that listens on a port and hands HTTP requests to FastAPI.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import health, me
from app.core.config import settings

app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    description="Detects, diagnoses and helps fix broken API integrations.",
)

# CORS: browsers block a page on one origin (localhost:3000) from calling an API
# on another origin (localhost:8000) unless the API explicitly allows it.
# This list says which frontends are allowed.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(me.router)
