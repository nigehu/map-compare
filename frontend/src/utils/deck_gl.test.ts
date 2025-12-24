import { describe, it, expect, beforeEach, vi } from 'vitest'
import { DeckGLMap } from './deck_gl'
import type { EmissionCollection, ObservationCollection } from '../api/api'

// Mock maplibre-gl
vi.mock('maplibre-gl', () => ({
  default: {
    Map: class {
      addControl = vi.fn()
      remove = vi.fn()
    },
    NavigationControl: class {},
  },
}))

// Mock @deck.gl/mapbox
vi.mock('@deck.gl/mapbox', () => ({
  MapboxOverlay: class {
    setProps = vi.fn()
    finalize = vi.fn()
  },
}))

// Mock @deck.gl/layers
vi.mock('@deck.gl/layers', () => ({
  IconLayer: class {
    id: string
    props: unknown
    constructor(props: { id: string; [key: string]: unknown }) {
      this.id = props.id
      this.props = props
    }
  },
  PolygonLayer: class {
    id: string
    props: unknown
    constructor(props: { id: string; [key: string]: unknown }) {
      this.id = props.id
      this.props = props
    }
  },
}))

describe('DeckGLMap', () => {
  let container: HTMLDivElement
  let map: DeckGLMap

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
    map = new DeckGLMap(container)
    vi.clearAllMocks()
  })

  describe('initialize', () => {
    it('should initialize the map with default options', () => {
      map.initialize()

      expect(map['map']).toBeDefined()
      expect(map['deck']).toBeDefined()
    })

    it('should initialize the map with custom options', () => {
      map.initialize({ center: [-122.4194, 37.7749], zoom: 10 })

      expect(map['map']).toBeDefined()
      expect(map['deck']).toBeDefined()
    })
  })

  describe('addEmissionsLayer', () => {
    beforeEach(() => {
      map.initialize()
    })

    it('should add emissions layer', () => {
      map.addEmissionsLayer(mockEmissionsData)

      expect(map['emissionsLayer']).toBeDefined()
      expect(map['deck']?.setProps).toHaveBeenCalled()
    })

    it('should create icon URL on first call', () => {
      expect(map['iconUrl']).toBeNull()

      map.addEmissionsLayer(mockEmissionsData)

      expect(map['iconUrl']).toBeDefined()
      expect(map['iconUrl']).toContain('data:image/svg+xml')
    })

    it('should reuse icon URL on subsequent calls', () => {
      map.addEmissionsLayer(mockEmissionsData)
      const firstIconUrl = map['iconUrl']

      map.addEmissionsLayer(mockEmissionsData)
      const secondIconUrl = map['iconUrl']

      expect(firstIconUrl).toBe(secondIconUrl)
    })

    it('should not add layer if deck is not initialized', () => {
      const newMap = new DeckGLMap(container)
      newMap.addEmissionsLayer(mockEmissionsData)

      expect(newMap['emissionsLayer']).toBeNull()
    })
  })

  describe('removeEmissionsLayer', () => {
    beforeEach(() => {
      map.initialize()
    })

    it('should remove emissions layer', () => {
      map.addEmissionsLayer(mockEmissionsData)
      expect(map['emissionsLayer']).toBeDefined()

      map.removeEmissionsLayer()

      expect(map['emissionsLayer']).toBeNull()
      expect(map['deck']?.setProps).toHaveBeenCalled()
    })

    it('should update layers after removal', () => {
      map.addEmissionsLayer(mockEmissionsData)
      const setPropsCallCount = (map['deck']?.setProps as any).mock.calls.length

      map.removeEmissionsLayer()

      expect((map['deck']?.setProps as any).mock.calls.length).toBeGreaterThan(
        setPropsCallCount
      )
    })
  })

  describe('addObservationsLayer', () => {
    beforeEach(() => {
      map.initialize()
    })

    it('should add observations layer', () => {
      map.addObservationsLayer(mockObservationsData)

      expect(map['observationsLayer']).toBeDefined()
      expect(map['deck']?.setProps).toHaveBeenCalled()
    })

    it('should not add layer if deck is not initialized', () => {
      const newMap = new DeckGLMap(container)
      newMap.addObservationsLayer(mockObservationsData)

      expect(newMap['observationsLayer']).toBeNull()
    })
  })

  describe('removeObservationsLayer', () => {
    beforeEach(() => {
      map.initialize()
    })

    it('should remove observations layer', () => {
      map.addObservationsLayer(mockObservationsData)
      expect(map['observationsLayer']).toBeDefined()

      map.removeObservationsLayer()

      expect(map['observationsLayer']).toBeNull()
      expect(map['deck']?.setProps).toHaveBeenCalled()
    })
  })

  describe('layer independence', () => {
    beforeEach(() => {
      map.initialize()
    })

    it('should keep observations layer when removing emissions layer', () => {
      map.addEmissionsLayer(mockEmissionsData)
      map.addObservationsLayer(mockObservationsData)

      map.removeEmissionsLayer()

      expect(map['emissionsLayer']).toBeNull()
      expect(map['observationsLayer']).toBeDefined()
    })

    it('should keep emissions layer when removing observations layer', () => {
      map.addEmissionsLayer(mockEmissionsData)
      map.addObservationsLayer(mockObservationsData)

      map.removeObservationsLayer()

      expect(map['emissionsLayer']).toBeDefined()
      expect(map['observationsLayer']).toBeNull()
    })

    it('should maintain both layers independently', () => {
      map.addEmissionsLayer(mockEmissionsData)
      expect(map['emissionsLayer']).toBeDefined()
      expect(map['observationsLayer']).toBeNull()

      map.addObservationsLayer(mockObservationsData)
      expect(map['emissionsLayer']).toBeDefined()
      expect(map['observationsLayer']).toBeDefined()
    })
  })

  describe('updateLayers', () => {
    beforeEach(() => {
      map.initialize()
    })

    it('should update deck with only emissions layer', () => {
      map.addEmissionsLayer(mockEmissionsData)

      const lastCall = (map['deck']?.setProps as any).mock.calls.slice(-1)[0]
      expect(lastCall[0].layers).toHaveLength(1)
      expect(lastCall[0].layers[0].id).toBe('emissions')
    })

    it('should update deck with only observations layer', () => {
      map.addObservationsLayer(mockObservationsData)

      const lastCall = (map['deck']?.setProps as any).mock.calls.slice(-1)[0]
      expect(lastCall[0].layers).toHaveLength(1)
      expect(lastCall[0].layers[0].id).toBe('observations')
    })

    it('should update deck with both layers', () => {
      map.addEmissionsLayer(mockEmissionsData)
      map.addObservationsLayer(mockObservationsData)

      const lastCall = (map['deck']?.setProps as any).mock.calls.slice(-1)[0]
      expect(lastCall[0].layers).toHaveLength(2)
      expect(lastCall[0].layers.map((l: any) => l.id)).toEqual([
        'emissions',
        'observations',
      ])
    })

    it('should update deck with empty layers array when all removed', () => {
      map.addEmissionsLayer(mockEmissionsData)
      map.addObservationsLayer(mockObservationsData)

      map.removeEmissionsLayer()
      map.removeObservationsLayer()

      const lastCall = (map['deck']?.setProps as any).mock.calls.slice(-1)[0]
      expect(lastCall[0].layers).toHaveLength(0)
    })
  })

  describe('remove', () => {
    beforeEach(() => {
      map.initialize()
    })

    it('should clean up deck and map', () => {
      map.remove()

      expect(map['deck']).toBeNull()
      expect(map['map']).toBeNull()
    })

    it('should call finalize on deck', () => {
      const finalizeSpy = map['deck']?.finalize

      map.remove()

      expect(finalizeSpy).toHaveBeenCalled()
    })

    it('should call remove on map', () => {
      const removeSpy = map['map']?.remove

      map.remove()

      expect(removeSpy).toHaveBeenCalled()
    })
  })
})
