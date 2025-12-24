import pytest
from scripts.create_observations import (
    generate_observations_geojson,
    generate_polygon_coordinates,
)


def test_generate_observations_geojson_default() -> None:
    """Test generating observations with default count of 1."""
    result = generate_observations_geojson()

    assert result["type"] == "FeatureCollection"
    assert "features" in result
    assert len(result["features"]) == 1


def test_generate_observations_geojson_multiple() -> None:
    """Test generating multiple observations."""
    count = 5
    result = generate_observations_geojson(count)

    assert result["type"] == "FeatureCollection"
    assert "features" in result
    assert len(result["features"]) == count


def test_generate_observations_geojson_structure() -> None:
    """Test that each observation has the correct GeoJSON structure."""
    result = generate_observations_geojson(1)
    feature = result["features"][0]

    # Check feature structure
    assert feature["type"] == "Feature"
    assert "geometry" in feature
    assert "properties" in feature

    # Check geometry structure
    geometry = feature["geometry"]
    assert geometry["type"] == "Polygon"
    assert "coordinates" in geometry
    assert len(geometry["coordinates"]) == 1  # Single outer ring

    # Check polygon coordinates
    coordinates = geometry["coordinates"][0]
    assert isinstance(coordinates, list)
    assert len(coordinates) >= 5  # At least 4 vertices + closing point

    # Check that polygon is closed (first and last points are the same)
    assert coordinates[0] == coordinates[-1]

    # Check coordinates are valid floats
    for coord in coordinates[:-1]:  # Check all but the last (duplicate) point
        lon, lat = coord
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
    assert properties["name"].startswith("Observation ")


def test_generate_observations_geojson_zero_count() -> None:
    """Test generating observations with zero count."""
    result = generate_observations_geojson(0)

    assert result["type"] == "FeatureCollection"
    assert "features" in result
    assert len(result["features"]) == 0


def test_generate_observations_geojson_large_count() -> None:
    """Test generating a large number of observations."""
    count = 100
    result = generate_observations_geojson(count)

    assert result["type"] == "FeatureCollection"
    assert len(result["features"]) == count


def test_generate_observations_geojson_randomness() -> None:
    """Test that multiple calls generate different data."""
    result1 = generate_observations_geojson(1)
    result2 = generate_observations_geojson(1)

    feature1 = result1["features"][0]
    feature2 = result2["features"][0]

    # At least one of these should be different
    coords_different = (
        feature1["geometry"]["coordinates"] != feature2["geometry"]["coordinates"]
    )
    id_different = feature1["properties"]["id"] != feature2["properties"]["id"]
    name_different = feature1["properties"]["name"] != feature2["properties"]["name"]

    assert coords_different or id_different or name_different


def test_generate_polygon_coordinates_structure() -> None:
    """Test that generate_polygon_coordinates creates valid polygon coordinates."""
    center_lon = -122.4194
    center_lat = 37.7749
    coordinates = generate_polygon_coordinates(center_lon, center_lat)

    # Check that we have a list of coordinates
    assert isinstance(coordinates, list)
    assert len(coordinates) >= 5  # At least 4 vertices + closing point
    assert len(coordinates) <= 9  # At most 8 vertices + closing point

    # Check that polygon is closed
    assert coordinates[0] == coordinates[-1]

    # Check all coordinates are near the center
    for coord in coordinates[:-1]:
        lon, lat = coord
        assert isinstance(lon, float)
        assert isinstance(lat, float)
        # Should be within a reasonable distance of center
        assert abs(lon - center_lon) < 0.1
        assert abs(lat - center_lat) < 0.1


def test_generate_polygon_coordinates_custom_size() -> None:
    """Test that custom size parameter affects polygon size."""
    center_lon = 0.0
    center_lat = 0.0
    small_size = 0.001
    large_size = 0.1

    small_coords = generate_polygon_coordinates(center_lon, center_lat, small_size)
    large_coords = generate_polygon_coordinates(center_lon, center_lat, large_size)

    # Calculate rough distance from center for both
    def max_distance_from_center(
        coords: list, center_lon: float, center_lat: float
    ) -> float:
        max_dist = 0
        for coord in coords[:-1]:
            lon, lat = coord
            dist = ((lon - center_lon) ** 2 + (lat - center_lat) ** 2) ** 0.5
            max_dist = max(max_dist, dist)
        return max_dist

    small_max_dist = max_distance_from_center(small_coords, center_lon, center_lat)
    large_max_dist = max_distance_from_center(large_coords, center_lon, center_lat)

    # Large polygon should generally be bigger
    assert large_max_dist > small_max_dist


def test_polygon_first_and_last_vertices_match() -> None:
    """Test that first and last vertices are identical in generated polygons."""
    center_lon = -73.935242
    center_lat = 40.730610
    coordinates = generate_polygon_coordinates(center_lon, center_lat)

    # First and last coordinates must be identical
    assert coordinates[0] == coordinates[-1]

    # Verify they're actually the same object reference
    assert coordinates[0] is coordinates[-1]

    # Check with multiple generations
    for _ in range(10):
        coords = generate_polygon_coordinates(
            center_lon=float(_ * 10), center_lat=float(_ * 5)
        )
        assert coords[0] == coords[-1]
        assert coords[0] is coords[-1]
