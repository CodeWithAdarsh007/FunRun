import type { Sample } from "../running/model";
import type { TerritoryBounds } from "@funrun/shared";
import type { TerritoryOverlay } from "../conquest/geometry";
export interface MapProps {
  lines?: Sample[][];
  position?: Sample;
  historical?: boolean;
  territories?: TerritoryOverlay[];
  onTerritory?: (id: string) => void;
  onViewport?: (bounds: TerritoryBounds) => void;
}
export const indiaCenter: [number, number] = [79, 22];
