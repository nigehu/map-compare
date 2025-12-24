import { IconLayer, PolygonLayer } from "@deck.gl/layers";
import { MapAdaptor, type MapOptions } from "./map_adaptor";
import type { EmissionCollection, EmissionProperties, ObservationCollection, ObservationFeature } from "../api/api";
import { MapboxOverlay } from "@deck.gl/mapbox";
import maplibregl from "maplibre-gl";

export class DeckGLMap extends MapAdaptor {
  private deck: MapboxOverlay | null = null;
  private map: maplibregl.Map | null = null;
  private iconUrl: string | null = null;
  private emissionsLayer: IconLayer<{
    coordinates: [number, number];
    properties: EmissionProperties;
  }> | null = null;
  private observationsLayer: PolygonLayer<ObservationFeature> | null = null;

  private createPlaceIcon(): string {
    // Create SVG for place icon
    const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#FF6B6B">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>`;
    return `data:image/svg+xml;base64,${btoa(iconSvg)}`;
  }

  initialize(options?: MapOptions): void {
    const map = new maplibregl.Map({
      container: this.container,
      style: {
        version: 8,
        sources: {
          'carto-light': {
            type: 'raster',
            tiles: [
              'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
              'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
              'https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
            ],
            tileSize: 256,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          },
        },
        layers: [
          {
            id: 'carto-light-layer',
            type: 'raster',
            source: 'carto-light',
          },
        ],
      },
      center: options?.center || [0, 0],
      zoom: options?.zoom || 2,
    });

    const deckOverlay = new MapboxOverlay({
      interleaved: true,
      layers: [],
    });
    map.addControl(deckOverlay);
    map.addControl(new maplibregl.NavigationControl());
    this.map = map;
    this.deck = deckOverlay;
  }

  addEmissionsLayer(data: EmissionCollection): void {
    if (!this.deck) return;

    // Create icon URL if not already created
    if (!this.iconUrl) {
      this.iconUrl = this.createPlaceIcon();
    }

    // Extract features for IconLayer
    type IconFeature = {
      coordinates: [number, number];
      properties: EmissionProperties;
    };

    const features: IconFeature[] = data.features.map((feature) => ({
      coordinates: feature.geometry.coordinates,
      properties: feature.properties,
    }));

    this.emissionsLayer = new IconLayer<IconFeature>({
      id: "emissions",
      data: features,
      getIcon: () => ({
        url: this.iconUrl!,
        width: 32,
        height: 32,
        anchorY: 32, // Anchor at bottom
      }),
      getPosition: (d: IconFeature) => d.coordinates as [number, number],
      getSize: 32,
      sizeScale: 1,
      // Interactive props
      pickable: true,
      autoHighlight: true,
      onClick: (info) =>
        info.object &&
        alert(`${info.object.properties.name} (ID: ${info.object.properties.id})`),
    });

    this.updateLayers();
  }

  private updateLayers(): void {
    if (!this.deck) return;

    const layers = [];
    if (this.emissionsLayer) {
      layers.push(this.emissionsLayer);
    }
    if (this.observationsLayer) {
      layers.push(this.observationsLayer);
    }

    this.deck.setProps({ layers });
  }

  removeEmissionsLayer(): void {
    if (!this.deck) return;
    this.emissionsLayer = null;
    this.updateLayers();
  }

  addObservationsLayer(data: ObservationCollection): void {
    if (!this.deck) return;

    this.observationsLayer = new PolygonLayer<ObservationFeature>({
      id: "observations",
      data: data.features,
      getPolygon: (d: ObservationFeature) => d.geometry.coordinates[0],
      getFillColor: [0, 0, 255, 25], // Blue with low opacity (rgba)
      getLineColor: [0, 0, 255, 255], // Blue outline
      getLineWidth: 2,
      lineWidthMinPixels: 2,
      pickable: true,
      autoHighlight: true,
      onClick: (info) =>
        info.object &&
        alert(`${info.object.properties.name} (ID: ${info.object.properties.id})`),
    });

    this.updateLayers();
  }

  removeObservationsLayer(): void {
    if (!this.deck) return;
    this.observationsLayer = null;
    this.updateLayers();
  }

  remove(): void {
    this.deck?.finalize();
    this.deck = null;
    this.map?.remove()
    this.map = null
  }
}
