import maplibregl from 'maplibre-gl'
import { MapAdaptor, type MapOptions } from './map_adaptor'
import type { EmissionCollection } from '../api/api'

export class MapLibreAdaptor extends MapAdaptor {
  private map: maplibregl.Map | null = null

  initialize(options?: MapOptions): void {
    this.map = new maplibregl.Map({
      container: this.container,
      style: 'https://demotiles.maplibre.org/style.json',
      center: options?.center || [0, 0],
      zoom: options?.zoom || 2,
    })
  }

  addEmissionsLayer(data: EmissionCollection): void {
    if (!this.map) return

    const map = this.map

    const addLayers = () => {
      console.log('Adding emissions layer')

      // Add emissions source
      map.addSource('emissions', {
        type: 'geojson',
        data: data as GeoJSON.FeatureCollection,
      })

      // Add circle layer for emissions points
      map.addLayer({
        id: 'emissions-layer',
        type: 'circle',
        source: 'emissions',
        paint: {
          'circle-radius': 8,
          'circle-color': '#FF6B6B',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#FFFFFF',
        },
      })

      // Add labels for emissions
      // map.addLayer({
      //   id: 'emissions-labels',
      //   type: 'symbol',
      //   source: 'emissions',
      //   layout: {
      //     'text-field': ['get', 'name'],
      //     'text-font': ['Open Sans Regular'],
      //     'text-offset': [0, 1.5],
      //     'text-anchor': 'top',
      //     'text-size': 12,
      //   },
      //   paint: {
      //     'text-color': '#000000',
      //     'text-halo-color': '#FFFFFF',
      //     'text-halo-width': 2,
      //   },
      // })
    }

    if (map.loaded()) {
      addLayers()
    } else {
      map.on('load', addLayers)
    }
  }

  removeEmissionsLayer(): void {
    if (!this.map) return

    const map = this.map

    if (map.getLayer('emissions-layer')) {
      map.removeLayer('emissions-layer')
    }
    if (map.getSource('emissions')) {
      map.removeSource('emissions')
    }
  }

  remove(): void {
    this.map?.remove()
    this.map = null
  }
}
