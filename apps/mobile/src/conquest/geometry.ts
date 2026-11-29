import type { GameTerritory, TerritoryGeometry } from "@funrun/shared";
import { meters, type Sample } from "../running/model";
import { colors } from "../theme";

export type TerritoryOverlay = Pick<
  GameTerritory,
  "id" | "geometry" | "state" | "mine"
>;

export function territoryFeatures(
  territories: TerritoryOverlay[],
): GeoJSON.FeatureCollection<TerritoryGeometry> {
  return {
    type: "FeatureCollection",
    features: territories.flatMap((t) =>
      t.geometry
        ? [
            {
              type: "Feature" as const,
              id: t.id,
              geometry: t.geometry,
              properties: {
                id: t.id,
                color:
                  t.state === "contested"
                    ? colors.violet
                    : t.mine
                      ? colors.lime
                      : colors.coral,
              },
            },
          ]
        : [],
    ),
  };
}

export const formatArea = (area: number) =>
  area >= 1_000_000
    ? (area / 1_000_000).toFixed(2) + " km²"
    : Math.round(area) + " m²";

export const formatDistance = (distance: number) =>
  distance >= 1000
    ? (distance / 1000).toFixed(2) + " km"
    : Math.round(distance) + " m";

function cross(ax: number, ay: number, bx: number, by: number) {
  return ax * by - ay * bx;
}

function contains(ring: number[][], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[j], ring[i]];
    if (
      a[1] > y !== b[1] > y &&
      x < a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1])
    )
      inside = !inside;
  }
  return inside;
}

// A UI preview only. The server clips and measures each eligible edge independently.
export function insidePreview(lines: Sample[][], shape: TerritoryGeometry) {
  const polygons =
    shape.type === "Polygon" ? [shape.coordinates] : shape.coordinates;
  const rings = polygons.flat();
  let total = 0;
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i];
      const x = a.longitude,
        y = a.latitude;
      const dx = b.longitude - x,
        dy = b.latitude - y;
      const stops = [0, 1];
      for (const ring of rings) {
        for (let j = 1; j < ring.length; j++) {
          const [p, q] = [ring[j - 1], ring[j]];
          const rx = q[0] - p[0],
            ry = q[1] - p[1];
          const d = cross(dx, dy, rx, ry);
          if (d === 0) continue;
          const t = cross(p[0] - x, p[1] - y, rx, ry) / d;
          const u = cross(p[0] - x, p[1] - y, dx, dy) / d;
          if (t > 0 && t < 1 && u >= 0 && u <= 1) stops.push(t);
        }
      }
      stops.sort((m, n) => m - n);
      const span = meters(a, b);
      for (let j = 1; j < stops.length; j++) {
        const middle = (stops[j] + stops[j - 1]) / 2;
        const mx = x + dx * middle,
          my = y + dy * middle;
        if (
          polygons.some(
            ([shell, ...holes]) =>
              contains(shell, mx, my) &&
              holes.every((hole) => !contains(hole, mx, my)),
          )
        )
          total += span * (stops[j] - stops[j - 1]);
      }
    }
  }
  return total;
}
