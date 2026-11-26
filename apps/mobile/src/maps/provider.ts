import type { Territory } from "@funrun/shared";
export interface MapViewport {
  west: number;
  south: number;
  east: number;
  north: number;
}
export interface MapProvider {
  kind: "mapbox";
  available: boolean;
  unavailableReason?: string;
  // Production adapter must return licensed server-defined geometry, never fixture points.
  loadTerritories(
    viewport: MapViewport,
    signal: AbortSignal,
  ): Promise<Territory[]>;
}
export const nativeMapProvider: MapProvider = {
  kind: "mapbox",
  available: false,
  unavailableReason:
    "Native Mapbox integration is planned for Task 002. It needs a development build, Mapbox configuration and reviewed playable polygons.",
  async loadTerritories() {
    throw new Error("MAP_PROVIDER_NOT_CONFIGURED");
  },
};
