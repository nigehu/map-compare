import type { EmissionCollection, ObservationCollection } from '../api/api'

export interface MapOptions {
  center?: [number, number]
  zoom?: number
}

export abstract class MapAdaptor {
  protected container: HTMLDivElement

  constructor(container: HTMLDivElement) {
    this.container = container
  }

  abstract initialize(options?: MapOptions): void
  abstract addEmissionsLayer(data: EmissionCollection): void
  abstract removeEmissionsLayer(): void
  abstract addObservationsLayer(data: ObservationCollection): void
  abstract removeObservationsLayer(): void
  abstract remove(): void
}
