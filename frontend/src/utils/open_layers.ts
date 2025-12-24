import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import XYZ from "ol/source/XYZ";
import GeoJSON from "ol/format/GeoJSON";
import {  Stroke, Style } from "ol/style";
import { MapAdaptor, type MapOptions } from "./map_adaptor";
import type { EmissionCollection } from "../api/api";
import CircleStyle from "ol/style/Circle";

export class OpenLayersAdaptor extends MapAdaptor {
  private map: Map | null = null;
  private style: Style | null = new Style({
    image: new CircleStyle({
      radius: 5,
      fill: undefined,
      stroke: new Stroke({ color: "red", width: 1 }),
    }),
  });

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

    // Create a vector source from GeoJSON data
    const vectorSource = new VectorSource({
      features: new GeoJSON().readFeatures(data, {
        featureProjection: "EPSG:3857", // Web Mercator projection
      }),
    });

    // Create a vector layer with styling for emissions points
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: this.style || undefined,
    });

    // Add the layer to the map
    this.map.addLayer(vectorLayer);
  }

  removeEmissionsLayer(): void {
    if (!this.map) return;

    const map = this.map;

    // Find and remove the emissions layer
    const layersToRemove = map.getLayers().getArray().filter(layer => {
      return layer instanceof VectorLayer;
    });

    layersToRemove.forEach(layer => {
      map.removeLayer(layer);
    });
  }

  remove(): void {
    this.map?.setTarget(undefined);
    this.map = null;
  }
}
