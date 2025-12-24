import { describe, it, expect, beforeEach, vi } from 'vitest'
import { MapLibreAdaptor } from './map_libre'
import type { EmissionCollection, ObservationCollection } from '../api/api'

// Mock Image to trigger onload immediately
class MockImage {
  onload: (() => void) | null = null
  src: string = ''
  width?: number
  height?: number

  constructor(width?: number, height?: number) {
    this.width = width
    this.height = height
    // Trigger onload asynchronously when src is set
    setTimeout(() => {
      if (this.onload) {
        this.onload()
      }
    }, 0)
  }
}

// @ts-expect-error - Replace global Image
global.Image = MockImage

// Mock maplibre-gl
vi.mock('maplibre-gl', () => ({
  default: {
    Map: class {
      loaded = vi.fn(() => true)
      on = vi.fn()
      addControl = vi.fn()
      addSource = vi.fn()
      addLayer = vi.fn()
      getLayer = vi.fn()
      getSource = vi.fn()
      removeLayer = vi.fn()
      removeSource = vi.fn()
      remove = vi.fn()
      hasImage = vi.fn(() => false)
      addImage = vi.fn()
    },
    NavigationControl: class {},
  },
}))

describe('MapLibreAdaptor', () => {
  let container: HTMLDivElement
  let adaptor: MapLibreAdaptor

  const mockEmissionsData: EmissionCollection = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [-122.4194, 37.7749],
        },
        properties: {
          id: 1,
          name: 'Emission Test',
        },
      },
    ],
  }

  const mockObservationsData: ObservationCollection = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [-122.4, 37.8],
              [-122.5, 37.8],
              [-122.5, 37.7],
              [-122.4, 37.7],
              [-122.4, 37.8],
            ],
          ],
        },
        properties: {
          id: 1,
          name: 'Observation Test',
        },
      },
    ],
  }

  beforeEach(() => {
    container = document.createElement('div')
    adaptor = new MapLibreAdaptor(container)
    vi.clearAllMocks()
  })

  describe('initialize', () => {
    it('should initialize the map with default options', () => {
      adaptor.initialize()

      expect(adaptor['map']).toBeDefined()
    })

    it('should initialize the map with custom options', () => {
      adaptor.initialize({ center: [-122.4194, 37.7749], zoom: 10 })

      expect(adaptor['map']).toBeDefined()
    })
  })

  describe('addEmissionsLayer', () => {
    beforeEach(() => {
      adaptor.initialize()
    })

    it('should add emissions layer when map is loaded', async () => {
      adaptor.addEmissionsLayer(mockEmissionsData)

      // Wait for the image to load asynchronously
      await new Promise((resolve) => setTimeout(resolve, 10))

      expect(adaptor['map']?.addSource).toHaveBeenCalledWith(
        'emissions',
        expect.objectContaining({
          type: 'geojson',
        })
      )
      expect(adaptor['map']?.addLayer).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'emissions-layer',
          type: 'symbol',
          source: 'emissions',
        })
      )
    })

    it('should create icon image when adding emissions layer', async () => {
      adaptor.addEmissionsLayer(mockEmissionsData)

      // Wait for the image to load asynchronously
      await new Promise((resolve) => setTimeout(resolve, 10))

      // Image creation happens asynchronously
      expect(adaptor['map']?.hasImage).toHaveBeenCalled()
      expect(adaptor['map']?.addImage).toHaveBeenCalled()
    })

    it('should not add layer if map is not initialized', () => {
      const newAdaptor = new MapLibreAdaptor(container)
      newAdaptor.addEmissionsLayer(mockEmissionsData)

      expect(newAdaptor['map']).toBeNull()
    })
  })

  describe('removeEmissionsLayer', () => {
    beforeEach(() => {
      adaptor.initialize()
    })

    it('should remove emissions layer', () => {
      adaptor.addEmissionsLayer(mockEmissionsData)

      // Mock that layer and source exist
      adaptor['map']!.getLayer = vi.fn(() => true as any)
      adaptor['map']!.getSource = vi.fn(() => true as any)

      adaptor.removeEmissionsLayer()

      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith('emissions-layer')
      expect(adaptor['map']?.removeSource).toHaveBeenCalledWith('emissions')
    })

    it('should handle removing non-existent layer gracefully', () => {
      adaptor['map']!.getLayer = vi.fn(() => false as any)
      adaptor['map']!.getSource = vi.fn(() => false as any)

      expect(() => adaptor.removeEmissionsLayer()).not.toThrow()
    })
  })

  describe('addObservationsLayer', () => {
    beforeEach(() => {
      adaptor.initialize()
    })

    it('should add observations fill and outline layers when map is loaded', () => {
      adaptor.addObservationsLayer(mockObservationsData)

      expect(adaptor['map']?.addSource).toHaveBeenCalledWith(
        'observations',
        expect.objectContaining({
          type: 'geojson',
        })
      )

      expect(adaptor['map']?.addLayer).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'observations-fill-layer',
          type: 'fill',
          source: 'observations',
        })
      )

      expect(adaptor['map']?.addLayer).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'observations-outline-layer',
          type: 'line',
          source: 'observations',
        })
      )
    })

    it('should use correct colors for observations', () => {
      adaptor.addObservationsLayer(mockObservationsData)

      const fillLayerCall = (adaptor['map']?.addLayer as any).mock.calls.find(
        (call: any) => call[0].id === 'observations-fill-layer'
      )

      expect(fillLayerCall[0].paint).toEqual({
        'fill-color': '#0000FF',
        'fill-opacity': 0.1,
      })

      const outlineLayerCall = (adaptor['map']?.addLayer as any).mock.calls.find(
        (call: any) => call[0].id === 'observations-outline-layer'
      )

      expect(outlineLayerCall[0].paint).toEqual({
        'line-color': '#0000FF',
        'line-width': 2,
      })
    })

    it('should not add layer if map is not initialized', () => {
      const newAdaptor = new MapLibreAdaptor(container)
      newAdaptor.addObservationsLayer(mockObservationsData)

      expect(newAdaptor['map']).toBeNull()
    })
  })

  describe('removeObservationsLayer', () => {
    beforeEach(() => {
      adaptor.initialize()
    })

    it('should remove both observation layers and source', () => {
      adaptor.addObservationsLayer(mockObservationsData)

      // Mock that layers and source exist
      adaptor['map']!.getLayer = vi.fn(() => true as any)
      adaptor['map']!.getSource = vi.fn(() => true as any)

      adaptor.removeObservationsLayer()

      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith('observations-outline-layer')
      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith('observations-fill-layer')
      expect(adaptor['map']?.removeSource).toHaveBeenCalledWith('observations')
    })

    it('should remove layers in correct order', () => {
      adaptor.addObservationsLayer(mockObservationsData)

      adaptor['map']!.getLayer = vi.fn(() => true as any)
      adaptor['map']!.getSource = vi.fn(() => true as any)

      adaptor.removeObservationsLayer()

      const removeLayerCalls = (adaptor['map']?.removeLayer as any).mock.calls
      expect(removeLayerCalls[0][0]).toBe('observations-outline-layer')
      expect(removeLayerCalls[1][0]).toBe('observations-fill-layer')
    })
  })

  describe('layer independence', () => {
    beforeEach(() => {
      adaptor.initialize()
      adaptor['map']!.getLayer = vi.fn(() => true as any)
      adaptor['map']!.getSource = vi.fn(() => true as any)
    })

    it('should keep observations layer when removing emissions layer', () => {
      adaptor.addEmissionsLayer(mockEmissionsData)
      adaptor.addObservationsLayer(mockObservationsData)

      adaptor.removeEmissionsLayer()

      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith('emissions-layer')
      expect(adaptor['map']?.removeSource).toHaveBeenCalledWith('emissions')

      // Should not remove observation layers
      expect(adaptor['map']?.removeLayer).not.toHaveBeenCalledWith('observations-fill-layer')
      expect(adaptor['map']?.removeLayer).not.toHaveBeenCalledWith('observations-outline-layer')
    })

    it('should keep emissions layer when removing observations layer', () => {
      adaptor.addEmissionsLayer(mockEmissionsData)
      adaptor.addObservationsLayer(mockObservationsData)

      adaptor.removeObservationsLayer()

      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith('observations-outline-layer')
      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith('observations-fill-layer')

      // Should not remove emissions layer
      expect(adaptor['map']?.removeLayer).not.toHaveBeenCalledWith('emissions-layer')
    })
  })

  describe('remove', () => {
    beforeEach(() => {
      adaptor.initialize()
    })

    it('should clean up map', () => {
      adaptor.remove()

      expect(adaptor['map']).toBeNull()
    })

    it('should call remove on map', () => {
      const removeSpy = adaptor['map']?.remove

      adaptor.remove()

      expect(removeSpy).toHaveBeenCalled()
    })
  })
})
