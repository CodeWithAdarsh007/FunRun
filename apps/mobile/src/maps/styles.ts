export const mapStyles = {
  Default: "mapbox://styles/mapbox/outdoors-v12",
  Satellite: "mapbox://styles/mapbox/satellite-v9",
  "Satellite streets": "mapbox://styles/mapbox/satellite-streets-v12",
  Dark: "mapbox://styles/mapbox/dark-v11",
} as const;
export type MapStyle = keyof typeof mapStyles;
