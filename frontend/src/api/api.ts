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

const API_BASE_URL = 'http://localhost:8000'

export async function fetchEmissions(): Promise<EmissionCollection> {
  const response = await fetch(`${API_BASE_URL}/emissions`)

  if (!response.ok) {
    throw new Error('Failed to fetch emissions')
  }

  return response.json()
}
