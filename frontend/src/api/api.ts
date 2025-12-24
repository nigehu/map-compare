export interface EmissionProperties {
  id: number
  name: string
}

export interface EmissionFeature {
  type: 'Feature'
  geometry: {
    type: 'Point'
    coordinates: [number, number]
  }
  properties: EmissionProperties
}

export interface EmissionCollection {
  type: 'FeatureCollection'
  features: EmissionFeature[]
}

export interface ObservationProperties {
  id: number
  name: string
}

export interface ObservationFeature {
  type: 'Feature'
  geometry: {
    type: 'Polygon'
    coordinates: [number, number][][]
  }
  properties: ObservationProperties
}

export interface ObservationCollection {
  type: 'FeatureCollection'
  features: ObservationFeature[]
}

const API_BASE_URL = 'http://localhost:8000'

export async function fetchEmissions(): Promise<EmissionCollection> {
  const response = await fetch(`${API_BASE_URL}/emissions`)

  if (!response.ok) {
    throw new Error('Failed to fetch emissions')
  }

  return response.json()
}

export async function fetchObservations(): Promise<ObservationCollection> {
  const response = await fetch(`${API_BASE_URL}/observations`)

  if (!response.ok) {
    throw new Error('Failed to fetch observations')
  }

  return response.json()
}
