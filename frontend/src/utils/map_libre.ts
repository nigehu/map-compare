import maplibregl from 'maplibre-gl'
import { MapAdaptor, type MapOptions } from './map_adaptor'
import type { EmissionCollection, ObservationCollection } from '../api/api'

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

      // Create SVG for place icon
      const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#FF6B6B">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
      </svg>`

      // Convert SVG to image
      const img = new Image(32, 32)
      img.onload = () => {
        if (!map.hasImage('place-icon')) {
          map.addImage('place-icon', img)
        }

        // Add emissions source
        map.addSource('emissions', {
          type: 'geojson',
          data: data as GeoJSON.FeatureCollection,
        })

        // Add symbol layer with place icon for emissions points
        map.addLayer({
          id: 'emissions-layer',
          type: 'symbol',
          source: 'emissions',
          layout: {
            'icon-image': 'place-icon',
            'icon-size': 1,
            'icon-anchor': 'bottom',
            'icon-allow-overlap': true,
          },
        })
      }

      img.src = `data:image/svg+xml;base64,${btoa(iconSvg)}`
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

  addObservationsLayer(data: ObservationCollection): void {
    if (!this.map) return

    const map = this.map

    const addLayers = () => {
      console.log('Adding observations layer')

      // Add observations source
      map.addSource('observations', {
        type: 'geojson',
        data: data as GeoJSON.FeatureCollection,
      })

      // Add fill layer for observations polygons
      map.addLayer({
        id: 'observations-fill-layer',
        type: 'fill',
        source: 'observations',
        paint: {
          'fill-color': '#0000FF',
          'fill-opacity': 0.1,
        },
      })

      // Add outline layer for observations polygons
      map.addLayer({
        id: 'observations-outline-layer',
        type: 'line',
        source: 'observations',
        paint: {
          'line-color': '#0000FF',
          'line-width': 2,
        },
      })
    }

    if (map.loaded()) {
      addLayers()
    } else {
      map.on('load', addLayers)
    }
  }

  removeObservationsLayer(): void {
    if (!this.map) return

    const map = this.map

    if (map.getLayer('observations-outline-layer')) {
      map.removeLayer('observations-outline-layer')
    }
    if (map.getLayer('observations-fill-layer')) {
      map.removeLayer('observations-fill-layer')
    }
    if (map.getSource('observations')) {
      map.removeSource('observations')
    }
  }

  remove(): void {
    this.map?.remove()
    this.map = null
  }
}
