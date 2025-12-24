import pytest
from scripts.create_emissions import generate_emissions_geojson


def test_generate_emissions_geojson_default() -> None:
    """Test generating emissions with default count of 1."""
    result = generate_emissions_geojson()

    assert result["type"] == "FeatureCollection"
    assert "features" in result
    assert len(result["features"]) == 1


def test_generate_emissions_geojson_multiple() -> None:
    """Test generating multiple emissions."""
    count = 5
    result = generate_emissions_geojson(count)

    assert result["type"] == "FeatureCollection"
    assert "features" in result
    assert len(result["features"]) == count


def test_generate_emissions_geojson_structure() -> None:
    """Test that each emission has the correct GeoJSON structure."""
    result = generate_emissions_geojson(1)
    feature = result["features"][0]

    # Check feature structure
    assert feature["type"] == "Feature"
    assert "geometry" in feature
    assert "properties" in feature

    # Check geometry structure
    geometry = feature["geometry"]
    assert geometry["type"] == "Point"
    assert "coordinates" in geometry
    assert len(geometry["coordinates"]) == 2

    # Check coordinates are valid floats
    lon, lat = geometry["coordinates"]
    assert isinstance(lon, float)
    assert isinstance(lat, float)
    assert -180 <= lon <= 180
    assert -90 <= lat <= 90

    # Check properties structure
    properties = feature["properties"]
    assert "id" in properties
    assert "name" in properties
    assert isinstance(properties["id"], int)
    assert isinstance(properties["name"], str)
    assert properties["name"].startswith("Emission ")


def test_generate_emissions_geojson_zero_count() -> None:
    """Test generating emissions with zero count."""
    result = generate_emissions_geojson(0)

    assert result["type"] == "FeatureCollection"
    assert "features" in result
    assert len(result["features"]) == 0


def test_generate_emissions_geojson_large_count() -> None:
    """Test generating a large number of emissions."""
    count = 100
    result = generate_emissions_geojson(count)

    assert result["type"] == "FeatureCollection"
    assert len(result["features"]) == count


def test_generate_emissions_geojson_randomness() -> None:
    """Test that multiple calls generate different data."""
    result1 = generate_emissions_geojson(1)
    result2 = generate_emissions_geojson(1)

    feature1 = result1["features"][0]
    feature2 = result2["features"][0]

    # At least one of these should be different
    coords_different = (
        feature1["geometry"]["coordinates"] != feature2["geometry"]["coordinates"]
    )
    id_different = feature1["properties"]["id"] != feature2["properties"]["id"]
    name_different = feature1["properties"]["name"] != feature2["properties"]["name"]

    assert coords_different or id_different or name_different
