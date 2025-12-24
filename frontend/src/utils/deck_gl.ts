import { GeoJsonLayer } from "@deck.gl/layers";
import { MapAdaptor, type MapOptions } from "./map_adaptor";
import type { EmissionCollection } from "../api/api";
import { MapboxOverlay } from "@deck.gl/mapbox";
import maplibregl from "maplibre-gl";

export class DeckGLAdaptor extends MapAdaptor {
  private deck: MapboxOverlay | null = null;
  private map: maplibregl.Map | null = null;

  initialize(options?: MapOptions): void {
    const map = new maplibregl.Map({
      container: this.container,
      style: "https://demotiles.maplibre.org/style.json",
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
    const emissionsLayer = new GeoJsonLayer({
      id: "emissions",
      data,
      // Styles
      filled: true,
      pointRadiusMinPixels: 2,
      pointRadiusScale: 2000,
      getPointRadius: (f) => 11 - f.properties.scalerank,
      getFillColor: [200, 0, 80, 180],
      // Interactive props
      pickable: true,
      autoHighlight: true,
      onClick: (info) =>
        info.object &&
        alert(
          `${info.object.properties.name} (${info.object.properties.abbrev})`
        ),
      // beforeId: 'watername_ocean' // In interleaved mode, render the layer under map labels
    });
    this.deck.setProps({
      layers: [emissionsLayer],
    });
  }

  removeEmissionsLayer(): void {
    if (!this.deck) return;
    this.deck.setProps({
      layers: [],
    });
  }

  remove(): void {
    this.deck?.finalize();
    this.deck = null;
    this.map?.remove()
    this.map = null
  }
}
