import type { Territory } from "@funrun/shared";
export interface MapViewport {
  west: number;
  south: number;
  east: number;
  north: number;
}
export interface ReviewedTerritory extends Territory {
  geometry:
    | { type: "Polygon"; coordinates: [number, number][][] }
    | { type: "MultiPolygon"; coordinates: [number, number][][][] };
}
export interface MapProvider {
  kind: "mapbox";
  available: boolean;
  unavailableReason?: string;
  // Production adapter must return licensed server-defined geometry, never fixture points.
  loadTerritories(
    viewport: MapViewport,
    signal: AbortSignal,
  ): Promise<ReviewedTerritory[]>;
}
export const territoryProvider: MapProvider = {
  kind: "mapbox",
  available: false,
  unavailableReason:
    "Playable districts will appear here once their boundaries and public access have been reviewed.",
  async loadTerritories() {
    throw new Error("MAP_PROVIDER_NOT_CONFIGURED");
  },
};
