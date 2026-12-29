"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import "maplibre-gl/dist/maplibre-gl.css";

// OpenFreeMap: free vector basemap, no API key or sign-up.
const STYLE_URL = "https://tiles.openfreemap.org/styles/bright";
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const ATTRIBUTION = `<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> ${OSM_ATTRIBUTION}`;

// The vector layer sets no zoom limit itself, and marker clustering throws
// without one, so every MapContainer using this layer must pass maxZoom.
export const MAP_MAX_ZOOM = 18;

const hasWebGL = () => {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
};

// Shared basemap for every Leaflet map. Falls back to OpenStreetMap raster
// tiles when WebGL is missing or the vector style cannot be loaded.
export default function BaseMapLayer() {
  const map = useMap();

  useEffect(() => {
    let layer;
    let cancelled = false;

    const showRasterFallback = () => {
      if (cancelled) return;
      layer?.remove();
      layer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: OSM_ATTRIBUTION,
        maxZoom: MAP_MAX_ZOOM,
      }).addTo(map);
    };

    if (hasWebGL()) {
      layer = maplibreGL({
        style: STYLE_URL,
        attributionControl: { customAttribution: ATTRIBUTION },
      }).addTo(map);

      const glMap = layer.getMaplibreMap();
      let styleLoaded = false;
      let failed = false;
      glMap.once("style.load", () => {
        styleLoaded = true;
      });
      glMap.on("error", () => {
        // Single tile errors after the style has loaded are not fatal.
        if (styleLoaded || failed) return;
        failed = true;
        // Defer: removing the GL map inside its own error handler is unsafe.
        setTimeout(showRasterFallback, 0);
      });
    } else {
      showRasterFallback();
    }

    return () => {
      cancelled = true;
      layer?.remove();
    };
  }, [map]);

  return null;
}
