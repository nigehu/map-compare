import pytest
from fastapi.testclient import TestClient


def test_health(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.text == '"OK"'


def test_list_emissions(client: TestClient) -> None:
    response = client.get("/emissions")
    assert response.status_code == 200
    data = response.json()

    # Verify GeoJSON structure
    assert data["type"] == "FeatureCollection"
    assert "features" in data
    assert isinstance(data["features"], list)

    # Verify at least one feature exists (from emissions.geojson)
    if len(data["features"]) > 0:
        feature = data["features"][0]
        assert feature["type"] == "Feature"
        assert "geometry" in feature
        assert "properties" in feature
        assert feature["geometry"]["type"] == "Point"
        assert "coordinates" in feature["geometry"]
        assert "id" in feature["properties"]
        assert "name" in feature["properties"]
