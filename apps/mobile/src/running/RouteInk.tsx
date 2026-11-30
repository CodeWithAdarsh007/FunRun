import React from "react";
import Svg, { Polyline } from "react-native-svg";
import { drawableRouteLines, type Sample } from "./model";
export function RouteInk({
  lines,
  height = 180,
}: {
  lines: Sample[][];
  height?: number | "100%";
}) {
  const paths = drawableRouteLines(lines);
  const points = paths.flat();
  if (!points.length) return null;
  const origin = points[0],
    scale = Math.cos((origin.latitude * Math.PI) / 180);
  const xy = (p: Sample) => [
    (p.longitude - origin.longitude) * scale,
    -(p.latitude - origin.latitude),
  ];
  const all = points.map(xy);
  const [left, top, right, bottom] = all.reduce(
    ([l, t, r, b], [x, y]) => [
      Math.min(l, x),
      Math.min(t, y),
      Math.max(r, x),
      Math.max(b, y),
    ],
    [0, 0, 0, 0],
  );
  const ratio = 160 / Math.max(right - left, bottom - top, 0.000001);
  return (
    <Svg
      width="100%"
      height={height}
      viewBox="0 0 200 180"
      accessibilityLabel="Recorded route outline"
    >
      {paths.map((line, i) => (
        <Polyline
          key={i}
          points={line
            .map((p) => {
              const [x, y] = xy(p);
              return [
                100 + (x - (left + right) / 2) * ratio,
                90 + (y - (top + bottom) / 2) * ratio,
              ].join(",");
            })
            .join(" ")}
          fill="none"
          stroke="#C7FF4A"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}
