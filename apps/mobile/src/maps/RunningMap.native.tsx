import React, { useEffect, useRef, useState } from "react";
import { View, Pressable } from "react-native";
import { Label } from "../ui";
import { indiaCenter, type MapProps } from "./running-map-types";
import type { Camera } from "@rnmapbox/maps";
import { territoryFeatures } from "../conquest/geometry";

export default function RunningMap({
  lines = [],
  position,
  historical,
  territories,
  onTerritory,
  onViewport,
}: MapProps) {
  const token = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
  const configured = !!token && /^pk\.[\w.-]+$/.test(token);
  const [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [attempt, retry] = useState(0);
  const camera = useRef<Camera>(null);
  const firstFocus = useRef(false);
  const [sdk, setSdk] = useState<typeof import("@rnmapbox/maps")>();
  useEffect(() => {
    if (!configured) return;
    try {
      const maps = require("@rnmapbox/maps") as typeof import("@rnmapbox/maps");
      void Promise.resolve(maps.default.setAccessToken(token))
        .then(() => {
          maps.default.setTelemetryEnabled(false);
          setSdk(maps);
        })
        .catch(() => setError("Mapbox could not initialize."));
    } catch {
      setError("Mapbox requires a native development build.");
    }
  }, [configured, token]);
  const latest = position ?? lines[lines.length - 1]?.at(-1);
  const center = latest
    ? ([latest.longitude, latest.latitude] as [number, number])
    : indiaCenter;
  const points = lines.flat();
  const focus = () => {
    if (historical && points.length > 1) {
      const bounds = points.reduce(
        ([west, south, east, north], p) => [
          Math.min(west, p.longitude),
          Math.min(south, p.latitude),
          Math.max(east, p.longitude),
          Math.max(north, p.latitude),
        ],
        [180, 90, -180, -90],
      );
      if (bounds[0] !== bounds[2] || bounds[1] !== bounds[3]) {
        camera.current?.fitBounds(
          [bounds[2], bounds[3]],
          [bounds[0], bounds[1]],
          48,
          400,
        );
        return;
      }
    }
    camera.current?.setCamera({
      centerCoordinate: center,
      heading: 0,
      zoomLevel: latest ? 15 : 4,
      animationDuration: 400,
    });
  };
  useEffect(() => {
    if (ready && latest && !firstFocus.current) {
      firstFocus.current = true;
      focus();
    }
  });
  if (!sdk || error)
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          padding: 24,
          backgroundColor: "#EAEDE5",
        }}
      >
        <Label style={{ color: "#07111F" }}>
          {error ||
            (!configured
              ? "Map unavailable. Add a public Mapbox token."
              : "Loading map…")}
        </Label>
        {sdk && error && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setError("");
              setReady(false);
              firstFocus.current = false;
              retry(attempt + 1);
            }}
          >
            <Label style={{ color: "#07111F" }}>Retry map</Label>
          </Pressable>
        )}
      </View>
    );
  const { MapView, Camera, ShapeSource, FillLayer, LineLayer, CircleLayer } =
    sdk;
  return (
    <View style={{ flex: 1 }}>
      <MapView
        key={attempt}
        style={{ flex: 1 }}
        styleURL="mapbox://styles/mapbox/outdoors-v12"
        attributionEnabled
        logoEnabled
        scaleBarEnabled={ready}
        scaleBarPosition={{ top: 8, left: 8 }}
        onMapIdle={
          onViewport
            ? ({ properties: { bounds } }) =>
                onViewport([
                  bounds.sw[0],
                  bounds.sw[1],
                  bounds.ne[0],
                  bounds.ne[1],
                ])
            : undefined
        }
        onDidFinishLoadingMap={() => setReady(true)}
        onMapLoadingError={() =>
          setError("Map tiles could not load. Check your connection and token.")
        }
      >
        <Camera
          ref={camera}
          defaultSettings={{ centerCoordinate: indiaCenter, zoomLevel: 4 }}
        />
        {!!territories?.length && (
          <ShapeSource
            id="territories"
            shape={territoryFeatures(territories)}
            onPress={
              onTerritory
                ? ({ features }) => {
                    const id: unknown = features[0]?.properties?.id;
                    if (typeof id === "string") onTerritory(id);
                  }
                : undefined
            }
          >
            <FillLayer
              id="territory-fill"
              style={{ fillColor: ["get", "color"], fillOpacity: 0.24 }}
            />
            <LineLayer
              id="territory-outline"
              style={{ lineColor: ["get", "color"], lineWidth: 2 }}
            />
          </ShapeSource>
        )}
        <ShapeSource
          id={historical ? "history" : "route"}
          shape={{
            type: "MultiLineString",
            coordinates: lines
              .filter((l) => l.length > 1)
              .map((l) => l.map((p) => [p.longitude, p.latitude])),
          }}
        >
          <LineLayer
            id="activity-line"
            style={{
              lineColor: "#087a71",
              lineWidth: 4,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        </ShapeSource>
        {latest && !historical && (
          <ShapeSource
            id="current-position"
            shape={{ type: "Point", coordinates: center }}
          >
            <CircleLayer
              id="position"
              style={{
                circleColor: "#087a71",
                circleRadius: 7,
                circleStrokeColor: "#fff",
                circleStrokeWidth: 2,
              }}
            />
          </ShapeSource>
        )}
      </MapView>
      {!ready && (
        <Label
          style={{
            position: "absolute",
            left: 12,
            top: 12,
            color: "#07111F",
            backgroundColor: "#fff",
          }}
        >
          Loading map…
        </Label>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Recenter · North"
        onPress={focus}
        style={{
          position: "absolute",
          right: 8,
          top: 8,
          width: 44,
          height: 44,
          borderRadius: 8,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#07111F",
        }}
      >
        <Label style={{ fontSize: 14 }}>N</Label>
      </Pressable>
    </View>
  );
}
