# Recipe for a container image of the backend. Docker builds it top to bottom.
# Used by docker-compose locally and by Render in production.

FROM python:3.13-slim

# Copy the uv binary in from its official image (no pip install needed).
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    PYTHONUNBUFFERED=1

# Install dependencies FIRST, in their own layer. Docker caches layers, so
# editing your code later doesn't re-download every package.
COPY pyproject.toml uv.lock ./
RUN uv sync --locked --no-dev

# Now copy the source code.
COPY . .

ENV PATH="/app/.venv/bin:$PATH"
EXPOSE 8000

# Apply migrations, then start the server. Hosts like Render set $PORT.
CMD ["sh", "-c", "alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
