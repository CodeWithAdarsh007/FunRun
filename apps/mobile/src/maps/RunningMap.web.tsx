import React, { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Label } from "../ui";
import { indiaCenter, type MapProps } from "./running-map-types";

export default function RunningMap({
  lines = [],
  position,
  historical,
}: MapProps) {
  const token = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
  const element = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const focused = useRef(false);
  const [status, set] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!token?.startsWith("pk.") || !element.current) return;
    set("loading");
    focused.current = false;
    let instance: mapboxgl.Map;
    try {
      instance = new mapboxgl.Map({
        container: element.current,
        accessToken: token,
        style: "mapbox://styles/mapbox/outdoors-v12",
        center: indiaCenter,
        zoom: 3.5,
        collectResourceTiming: false,
        performanceMetricsCollection: false,
      });
    } catch {
      set("error");
      return;
    }
    map.current = instance;
    instance.addControl(new mapboxgl.NavigationControl(), "top-right");
    instance.addControl(
      new mapboxgl.ScaleControl({ maxWidth: 80, unit: "metric" }),
      "bottom-left",
    );
    instance.on("load", () => {
      instance.addSource("run", {
        type: "geojson",
        data: { type: "MultiLineString", coordinates: [] },
      });
      instance.addLayer({
        id: "run",
        type: "line",
        source: "run",
        paint: { "line-color": "#087a71", "line-width": 4 },
      });
      set("ready");
    });
    instance.on("error", () => {
      if (!instance.isStyleLoaded()) set("error");
    });
    const resize = new ResizeObserver(() => instance.resize());
    resize.observe(element.current);
    const timeout = setTimeout(() => {
      if (!instance.loaded()) set((s) => (s === "ready" ? s : "error"));
    }, 15000);
    return () => {
      clearTimeout(timeout);
      resize.disconnect();
      map.current = null;
      instance.remove();
    };
  }, [token, attempt]);
  const last = position ?? lines.at(-1)?.at(-1);
  const focus = () => {
    if (historical && lines.some((l) => l.length > 1)) {
      const bounds = new mapboxgl.LngLatBounds();
      for (const line of lines)
        for (const p of line) bounds.extend([p.longitude, p.latitude]);
      map.current?.fitBounds(bounds, { padding: 35, maxZoom: 16 });
      return;
    }
    map.current?.easeTo({
      center: last ? [last.longitude, last.latitude] : indiaCenter,
      zoom: last ? 15 : 3.5,
      bearing: 0,
      pitch: 0,
    });
  };
  useEffect(() => {
    if (status !== "ready" || !map.current) return;
    (
      map.current.getSource("run") as mapboxgl.GeoJSONSource | undefined
    )?.setData({
      type: "MultiLineString",
      coordinates: lines
        .filter((l) => l.length > 1)
        .map((l) => l.map((p) => [p.longitude, p.latitude])),
    });
    if (last && !focused.current) {
      focused.current = true;
      focus();
    }
  }, [status, lines, last, historical]);
  useEffect(() => {
    if (status !== "ready" || !map.current || !last || historical) return;
    const marker = new mapboxgl.Marker({ color: "#087a71" })
      .setLngLat([last.longitude, last.latitude])
      .addTo(map.current);
    return () => {
      marker.remove();
    };
  }, [last, status, historical]);
  return (
    <View style={{ flex: 1, backgroundColor: "#EAEDE5", overflow: "hidden" }}>
      <div
        ref={element}
        aria-label="Mapbox geographical map"
        data-testid={status === "ready" ? "mapbox-ready" : undefined}
        style={{ position: "absolute", inset: 0 }}
      />
      {(!token?.startsWith("pk.") || status !== "ready") && (
        <View
          style={{
            padding: 18,
            alignSelf: "flex-start",
            backgroundColor: "#EAEDE5",
          }}
        >
          <Label style={{ color: "#07111F" }}>
            {!token?.startsWith("pk.")
              ? "Map unavailable. Add a public Mapbox token."
              : status === "loading"
                ? "Loading geographical map…"
                : "Map unavailable. Check WebGL, your connection or token restrictions."}
          </Label>
          {status === "error" && (
            <Pressable
              accessibilityRole="button"
              onPress={() => retry((i) => i + 1)}
            >
              <Label style={{ color: "#07111F" }}>Retry map</Label>
            </Pressable>
          )}
        </View>
      )}
      {status === "ready" && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Recenter · North"
          onPress={focus}
          style={{
            position: "absolute",
            right: 8,
            bottom: 32,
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
      )}
    </View>
  );
}
