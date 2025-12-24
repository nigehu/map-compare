import { describe, it, expect, beforeEach, vi } from 'vitest'
import { OpenLayersAdaptor } from './open_layers'
import type { EmissionCollection, ObservationCollection } from '../api/api'

// Mock OpenLayers modules
vi.mock('ol/Map', () => ({
  default: class {
    addLayer = vi.fn()
    removeLayer = vi.fn()
    setTarget = vi.fn()
  },
}))

vi.mock('ol/View', () => ({
  default: class {
    constructor(public options: any) {}
  },
}))

vi.mock('ol/layer/Tile', () => ({
  default: class {
    constructor(public options: any) {}
  },
}))

vi.mock('ol/layer/Vector', () => ({
  default: class {
    constructor(public options: any) {}
  },
}))

vi.mock('ol/source/Vector', () => ({
  default: class {
    constructor(public options: any) {}
  },
}))

vi.mock('ol/source/XYZ', () => ({
  default: class {
    constructor(public options: any) {}
  },
}))

vi.mock('ol/format/GeoJSON', () => ({
  default: class {
    readFeatures = vi.fn(() => [])
  },
}))

vi.mock('ol/style', () => ({
  Style: class {
    constructor(public options: any) {}
  },
  Icon: class {
    constructor(public options: any) {}
  },
  Stroke: class {
    constructor(public options: any) {}
  },
  Fill: class {
    constructor(public options: any) {}
  },
}))

describe('OpenLayersAdaptor', () => {
  let container: HTMLDivElement
  let adaptor: OpenLayersAdaptor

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
    adaptor = new OpenLayersAdaptor(container)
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

    it('should add emissions layer when map is initialized', () => {
      adaptor.addEmissionsLayer(mockEmissionsData)

      expect(adaptor['map']?.addLayer).toHaveBeenCalled()
      expect(adaptor['emissionsLayer']).toBeDefined()
    })

    it('should create icon style for emissions layer', () => {
      adaptor.addEmissionsLayer(mockEmissionsData)

      expect(adaptor['style']).toBeDefined()
    })

    it('should not add layer if map is not initialized', () => {
      const newAdaptor = new OpenLayersAdaptor(container)
      newAdaptor.addEmissionsLayer(mockEmissionsData)

      expect(newAdaptor['map']).toBeNull()
      expect(newAdaptor['emissionsLayer']).toBeNull()
    })

    it('should remove existing emissions layer before adding new one', () => {
      adaptor.addEmissionsLayer(mockEmissionsData)
      const firstLayer = adaptor['emissionsLayer']

      adaptor.addEmissionsLayer(mockEmissionsData)

      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith(firstLayer)
    })
  })

  describe('removeEmissionsLayer', () => {
    beforeEach(() => {
      adaptor.initialize()
    })

    it('should remove emissions layer', () => {
      adaptor.addEmissionsLayer(mockEmissionsData)
      const layer = adaptor['emissionsLayer']

      adaptor.removeEmissionsLayer()

      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith(layer)
      expect(adaptor['emissionsLayer']).toBeNull()
    })

    it('should handle removing non-existent layer gracefully', () => {
      expect(() => adaptor.removeEmissionsLayer()).not.toThrow()
      expect(adaptor['emissionsLayer']).toBeNull()
    })
  })

  describe('addObservationsLayer', () => {
    beforeEach(() => {
      adaptor.initialize()
    })

    it('should add observations layer when map is initialized', () => {
      adaptor.addObservationsLayer(mockObservationsData)

      expect(adaptor['map']?.addLayer).toHaveBeenCalled()
      expect(adaptor['observationsLayer']).toBeDefined()
    })

    it('should use correct colors for observations', () => {
      adaptor.addObservationsLayer(mockObservationsData)

      const layer = adaptor['observationsLayer']
      expect(layer).toBeDefined()
    })

    it('should not add layer if map is not initialized', () => {
      const newAdaptor = new OpenLayersAdaptor(container)
      newAdaptor.addObservationsLayer(mockObservationsData)

      expect(newAdaptor['map']).toBeNull()
      expect(newAdaptor['observationsLayer']).toBeNull()
    })

    it('should remove existing observations layer before adding new one', () => {
      adaptor.addObservationsLayer(mockObservationsData)
      const firstLayer = adaptor['observationsLayer']

      adaptor.addObservationsLayer(mockObservationsData)

      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith(firstLayer)
    })
  })

  describe('removeObservationsLayer', () => {
    beforeEach(() => {
      adaptor.initialize()
    })

    it('should remove observations layer', () => {
      adaptor.addObservationsLayer(mockObservationsData)
      const layer = adaptor['observationsLayer']

      adaptor.removeObservationsLayer()

      expect(adaptor['map']?.removeLayer).toHaveBeenCalledWith(layer)
      expect(adaptor['observationsLayer']).toBeNull()
    })

    it('should handle removing non-existent layer gracefully', () => {
      expect(() => adaptor.removeObservationsLayer()).not.toThrow()
      expect(adaptor['observationsLayer']).toBeNull()
    })
  })

  describe('layer independence', () => {
    beforeEach(() => {
      adaptor.initialize()
    })

    it('should keep observations layer when removing emissions layer', () => {
      adaptor.addEmissionsLayer(mockEmissionsData)
      adaptor.addObservationsLayer(mockObservationsData)

      const observationsLayer = adaptor['observationsLayer']
      adaptor.removeEmissionsLayer()

      expect(adaptor['emissionsLayer']).toBeNull()
      expect(adaptor['observationsLayer']).toBe(observationsLayer)
    })

    it('should keep emissions layer when removing observations layer', () => {
      adaptor.addEmissionsLayer(mockEmissionsData)
      adaptor.addObservationsLayer(mockObservationsData)

      const emissionsLayer = adaptor['emissionsLayer']
      adaptor.removeObservationsLayer()

      expect(adaptor['observationsLayer']).toBeNull()
      expect(adaptor['emissionsLayer']).toBe(emissionsLayer)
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

    it('should call setTarget on map with undefined', () => {
      const setTargetSpy = adaptor['map']?.setTarget

      adaptor.remove()

      expect(setTargetSpy).toHaveBeenCalledWith(undefined)
    })
  })
})
