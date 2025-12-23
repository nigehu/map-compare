import argparse
import json
from pathlib import Path
from faker import Faker


def generate_emissions_geojson(count: int = 1) -> dict:
    """Generate a GeoJSON FeatureCollection with random emission points.

    Args:
        count: Number of emission points to generate (default: 1)

    Returns:
        GeoJSON FeatureCollection dictionary
    """
    fake = Faker()
    features = []

    for _ in range(count):
        feature = {
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [
                    float(fake.longitude()),
                    float(fake.latitude())
                ]
            },
            "properties": {
                "id": fake.random_int(min=1, max=10000),
                "name": f"Emission {fake.word().capitalize()}"
            }
        }
        features.append(feature)

    geojson = {
        "type": "FeatureCollection",
        "features": features
    }
    return geojson


def main() -> None:
    """Generate and save emissions.geojson file to the data directory."""
    parser = argparse.ArgumentParser(description="Generate fake emission data as GeoJSON")
    parser.add_argument(
        "count",
        type=int,
        nargs="?",
        default=1,
        help="Number of emission points to generate (default: 1)"
    )
    args = parser.parse_args()

    # Get the data directory path
    script_dir = Path(__file__).parent
    data_dir = script_dir.parent / "data"

    # Ensure data directory exists
    data_dir.mkdir(exist_ok=True)

    # Generate GeoJSON
    geojson_data = generate_emissions_geojson(args.count)

    # Write to file
    output_file = data_dir / "emissions.geojson"
    with open(output_file, "w") as f:
        json.dump(geojson_data, f, indent=2)

    print(f"Generated {output_file}")
    print(f"Features: {len(geojson_data['features'])}")


if __name__ == "__main__":
    main()
