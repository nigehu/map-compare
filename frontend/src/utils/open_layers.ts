import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import XYZ from "ol/source/XYZ";
import GeoJSON from "ol/format/GeoJSON";
import { Style, Icon, Stroke, Fill } from "ol/style";
import { MapAdaptor, type MapOptions } from "./map_adaptor";
import type { EmissionCollection, ObservationCollection } from "../api/api";

export class OpenLayersAdaptor extends MapAdaptor {
  private map: Map | null = null;
  private style: Style | null = null;
  private emissionsLayer: VectorLayer<VectorSource> | null = null;
  private observationsLayer: VectorLayer<VectorSource> | null = null;

  private createIconStyle(): Style {
    // Create SVG for place icon similar to MUI PlaceIcon
    const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#FF6B6B">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>`;
    const iconDataUrl = `data:image/svg+xml;base64,${btoa(iconSvg)}`;

    return new Style({
      image: new Icon({
        src: iconDataUrl,
        scale: 1,
        anchor: [0.5, 1], // Anchor at bottom center (typical for location pins)
      }),
    });
  }

  initialize(options?: MapOptions): void {
    this.map = new Map({
      target: this.container,
      layers: [
        new TileLayer({
          source: new XYZ({
            url: "https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          }),
        }),
      ],
      view: new View({
        center: options?.center || [0, 0],
        zoom: options?.zoom || 2,
      }),
    });
  }

  addEmissionsLayer(data: EmissionCollection): void {
    if (!this.map) return;

    // Remove existing emissions layer if present
    this.removeEmissionsLayer();

    // Create icon style if not already created
    if (!this.style) {
      this.style = this.createIconStyle();
    }

    // Create a vector source from GeoJSON data
    const vectorSource = new VectorSource({
      features: new GeoJSON().readFeatures(data, {
        featureProjection: "EPSG:3857", // Web Mercator projection
      }),
    });

    // Create a vector layer with styling for emissions points
    this.emissionsLayer = new VectorLayer({
      source: vectorSource,
      style: this.style,
    });

    // Add the layer to the map
    this.map.addLayer(this.emissionsLayer);
  }

  removeEmissionsLayer(): void {
    if (!this.map || !this.emissionsLayer) return;

    this.map.removeLayer(this.emissionsLayer);
    this.emissionsLayer = null;
  }

  addObservationsLayer(data: ObservationCollection): void {
    if (!this.map) return;

    // Remove existing observations layer if present
    this.removeObservationsLayer();

    // Create a vector source from GeoJSON data
    const vectorSource = new VectorSource({
      features: new GeoJSON().readFeatures(data, {
        featureProjection: "EPSG:3857", // Web Mercator projection
      }),
    });

    // Create a vector layer for observations
    this.observationsLayer = new VectorLayer({
      source: vectorSource,
      style: new Style({
        stroke: new Stroke({
          color: 'blue',
          width: 2,
        }),
        fill: new Fill({
          color: 'rgba(0, 0, 255, 0.1)',
        }),
      }),
    });

    // Add the layer to the map
    this.map.addLayer(this.observationsLayer);
  }

  removeObservationsLayer(): void {
    if (!this.map || !this.observationsLayer) return;

    this.map.removeLayer(this.observationsLayer);
    this.observationsLayer = null;
  }

  remove(): void {
    this.map?.setTarget(undefined);
    this.map = null;
  }
}
