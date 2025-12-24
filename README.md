# Map Compare

A performance comparison tool for evaluating different frontend mapping libraries using methane emission data. This project provides a side-by-side testing environment for MapLibre, deck.gl, and OpenLayers with realistic geospatial datasets.

## Overview

Map Compare helps developers evaluate and compare the performance and capabilities of popular web mapping libraries. The application displays two types of geospatial data:

- **Emissions** - Point data representing methane emission sources
- **Observations** - Polygon data representing observation areas

## Architecture

### Backend (FastAPI)

The backend provides a REST API for serving GeoJSON data and includes utilities for generating test datasets.

- **Technology**: FastAPI with Python 3.14+
- **Purpose**: Generate and serve GeoJSON test data
- **Validation**: Pydantic schemas
- **Package Manager**: uv

### Frontend (React + Vite)

A single-page application that renders maps using different libraries and allows toggling between them.

- **Technology**: React 19, TypeScript, Vite
- **UI Framework**: Material-UI (MUI)
- **Mapping Libraries**:
  - MapLibre GL JS
  - deck.gl
  - OpenLayers
- **State Management**: TanStack Query (React Query)
- **Package Manager**: pnpm

## Project Structure

```
map_compare/
├── api/                    # Backend application
│   ├── app/               # FastAPI route handlers
│   │   └── main.py        # API endpoints (/health, /emissions, /observations)
│   ├── scripts/           # Data generation utilities
│   │   ├── create_emissions.py
│   │   ├── create_observations.py
│   │   └── tests/         # Script tests
│   ├── data/              # Generated GeoJSON files
│   ├── pyproject.toml     # Python dependencies
│   └── Dockerfile         # Container configuration
│
└── frontend/              # Frontend application
    ├── src/
    │   ├── components/    # React components
    │   │   ├── map/       # Map component with library adapters
    │   │   ├── side_panel/
    │   │   ├── layer_toggle_panel/
    │   │   └── emissions_panel/
    │   ├── utils/         # Map library adapters
    │   │   ├── map_libre.ts
    │   │   ├── deck_gl.ts
    │   │   └── open_layers.ts
    │   ├── api/           # Backend API client
    │   └── types/         # TypeScript type definitions
    └── package.json
```

## Getting Started

### Prerequisites

- **Backend**: Python 3.14+ and [uv](https://github.com/astral-sh/uv)
- **Frontend**: Node.js 18+ and [pnpm](https://pnpm.io/)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd map_compare
```

2. Install backend dependencies:
```bash
cd api
uv sync
```

3. Install frontend dependencies:
```bash
cd frontend
pnpm install
```

### Generating Test Data

Before running the application, generate GeoJSON test data:

```bash
cd api
uv run python scripts/create_emissions.py
uv run python scripts/create_observations.py
```

This creates `emissions.geojson` and `observations.geojson` in the `api/data/` directory.

### Running the Application

**Start the backend server:**
```bash
cd api
uv run uvicorn app.main:app --reload
```
The API will be available at `http://localhost:8000`

**Start the frontend development server:**
```bash
cd frontend
pnpm dev
```
The application will be available at `http://localhost:3000`

### API Endpoints

- `GET /health` - Health check endpoint
- `GET /emissions` - Returns emissions GeoJSON data
- `GET /observations` - Returns observations GeoJSON data

## Testing

### Backend Tests
```bash
cd api
uv run pytest
```

### Frontend Tests
```bash
cd frontend
pnpm test              # Run tests
pnpm test:ui           # Run tests with UI
pnpm test:coverage     # Run tests with coverage
```

## License

MIT

## Technology Stack

**Backend:**
- FastAPI
- Pydantic
- Uvicorn
- Faker (for test data generation)
- pytest

**Frontend:**
- React 19
- TypeScript
- Vite
- Material-UI
- MapLibre GL JS
- deck.gl
- OpenLayers
- TanStack Query
- Vitest

## Deployment

The project includes Docker configuration for containerized deployment. See [Dockerfile](api/Dockerfile) for details.
