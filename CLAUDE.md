# Project Context

This projects is for testing out different frontend mapping libraries and testing their functionality. It will be using methane emission data as points and polygons to test the performance. Polygons will be referred to as "Observations" and points will be referred to as "Emissions". When working with this codebase, prioritize readability over cleverness. Ask clarifying questions before making architectural changes.

## About This Project

FastAPI REST API for backend interaction and Pydantic for validation. React and vite are used for a single page application for the frontend display. The backend will be focused on generating test data in the form of geojson files and serving them using FastAPI. The frontend will use the data from the backend to demonstrate the capability of different mapping libraries. 

## Key Directories

- `api/` - backend application
- `api/app/` - route handlers
- `api/scripts/` - scripts for generating geojson files
- `api/data/` - output location for scripts and location for serving geojson data
- `frontend/` - frontend application
- `app/

## Standards

- Type hints required on all functions
- pytest for testing (fixtures in `tests/conftest.py`)
- PEP 8 with 100 character lines

## Common Commands
```bash
uv run uvicorn app.main:app --reload    # dev backend server
uv run pytest                           # run tests
pnpm dev                                # dev frontend server

```

**WEB MAP DEVELOPMENT SPECIFICATION SCHEMA**

**REQUIRED CONTEXT**
- Objective: Display large amounts of point and polygon data on a web map
- Data source: [GeoJSON]
- Data structure: [column names, format, sample row if available]

**VISUAL SPECIFICATIONS**
- Base map style: [street/satellite]
- Geometry type: [points/polygons]
- Color palette: [hex codes]
- Custom styling: [marker icons, opacity values]

**INTERACTION REQUIREMENTS**
- Click events: [popup content, navigation]
- User controls: [filters, layer toggles]
- Clustering: [yes]
- Zoom behavior: [min/max levels, initial bounds]
- Mobile optimization: [optional]

**TECHNICAL CONSTRAINTS**
- Library: [Leaflet/Mapbox/MapLibre/deck.gl] (default: Leaflet if unspecified)
- Data volume: [10000]
- Performance needs: [clustering, lazy loading]
- External dependencies: [N/A]

**EXAMPLE STRUCTURED REQUEST:**
```
Objective: Display coffee shop locations with ratings
Data: CSV with columns [name, latitude, longitude, rating, hours]
Style: Light street map, warm brown markers (#8B4513)
Interaction: Popups showing name + rating, search by name, cluster when >10 visible
Library: Leaflet
Volume: ~50 locations
```