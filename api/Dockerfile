FROM python:3.14-slim-bookworm as base

ENV \
  PYTHONFAULTHANDLER=TRUE \
  PYTHONUNBUFFERED=TRUE \
  PYTHONDONTWRITEBYTECODE=TRUE

WORKDIR /app

FROM base as builder

RUN apt-get update \
  && apt-get install -y --no-install-recommends curl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv

COPY pyproject.toml uv.lock ./

RUN uv sync --frozen --no-install-project

COPY app app
COPY scripts scripts

RUN uv sync --frozen

RUN mkdir -p /app/data
VOLUME /app/data

RUN uv run scripts/create_emissions.py 1000
RUN uv run scripts/create_observations.py 1000

ENV PORT=8000
EXPOSE ${PORT}

CMD ["uv", "run", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
