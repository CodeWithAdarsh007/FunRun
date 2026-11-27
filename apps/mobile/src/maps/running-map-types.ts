import type { Sample } from "../running/model";
export interface MapProps {
  lines?: Sample[][];
  position?: Sample;
  historical?: boolean;
}
export const indiaCenter: [number, number] = [79, 22];
