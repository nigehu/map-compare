import argparse
import json
import math
import random
from pathlib import Path
from faker import Faker


def generate_polygon_coordinates(
    center_lon: float, center_lat: float, size: float = 0.01
) -> list:
    """Generate coordinates for a random polygon around a center point.

    Args:
        center_lon: Longitude of the polygon center
        center_lat: Latitude of the polygon center
        size: Approximate size of the polygon in degrees (default: 0.01)

    Returns:
        List of coordinate pairs forming a closed polygon
    """
    # Generate a random polygon with 4-8 vertices
    num_vertices = random.randint(4, 8)
    coordinates = []

    for i in range(num_vertices):
        angle = (2 * 3.14159 * i) / num_vertices
        # Add some randomness to create irregular polygons
        radius = size * random.uniform(0.5, 1.5)

        offset_lon = radius * math.cos(angle)
        offset_lat = radius * math.sin(angle)

        lon = center_lon + offset_lon
        lat = center_lat + offset_lat
        coordinates.append([lon, lat])

    # Close the polygon by adding the first point at the end
    coordinates.append(coordinates[0])

    return coordinates


def generate_observations_geojson(count: int = 1) -> dict:
    """Generate a GeoJSON FeatureCollection with random observation polygons.

    Args:
        count: Number of observation polygons to generate (default: 1)

    Returns:
        GeoJSON FeatureCollection dictionary
    """
    fake = Faker()
    features = []

    for _ in range(count):
        center_lon = float(fake.longitude())
        center_lat = float(fake.latitude())

        feature = {
            "type": "Feature",
            "geometry": {
                "type": "Polygon",
                "coordinates": [generate_polygon_coordinates(center_lon, center_lat)],
            },
            "properties": {
                "id": fake.random_int(min=1, max=10000),
                "name": f"Observation {fake.word().capitalize()}",
            },
        }
        features.append(feature)

    geojson = {"type": "FeatureCollection", "features": features}
    return geojson


def main() -> None:
    """Generate and save observations.geojson file to the data directory."""
    parser = argparse.ArgumentParser(
        description="Generate fake observation polygon data as GeoJSON"
    )
    parser.add_argument(
        "count",
        type=int,
        nargs="?",
        default=1,
        help="Number of observation polygons to generate (default: 1)",
    )
    args = parser.parse_args()

    # Get the data directory path
    script_dir = Path(__file__).parent
    data_dir = script_dir.parent / "data"

    # Ensure data directory exists
    data_dir.mkdir(exist_ok=True)

    # Generate GeoJSON
    geojson_data = generate_observations_geojson(args.count)

    # Write to file
    output_file = data_dir / "observations.geojson"
    with open(output_file, "w") as f:
        json.dump(geojson_data, f, indent=2)

    print(f"Generated {output_file}")
    print(f"Features: {len(geojson_data['features'])}")


if __name__ == "__main__":
    main()
