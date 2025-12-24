import json
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from structlog import get_logger


log = get_logger()

app = FastAPI(title="map_compare")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:3000", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> str:
    """Return OK if app is reachable."""
    return "OK"


@app.get("/emissions")
def list_emissions() -> dict:
    """Return emissions data from emissions.geojson file."""
    data_dir = Path(__file__).parent.parent / "data"
    geojson_file = data_dir / "emissions.geojson"

    print(geojson_file)

    if not geojson_file.exists():
        raise HTTPException(status_code=404, detail="emissions.geojson file not found")

    with open(geojson_file, "r") as f:
        geojson_data = json.load(f)

    return geojson_data


@app.get("/observations")
def list_observations() -> dict:
    """Return observations data from observations.geojson file."""
    data_dir = Path(__file__).parent.parent / "data"
    geojson_file = data_dir / "observations.geojson"

    if not geojson_file.exists():
        raise HTTPException(status_code=404, detail="observations.geojson file not found")

    with open(geojson_file, "r") as f:
        geojson_data = json.load(f)

    return geojson_data

