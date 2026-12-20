import {
  Map as World,
  type MapOptions,
  type StyleSpecification,
  Marker,
} from "maplibre-gl";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Point, Stop } from "./game";

const style: StyleSpecification = {
  version: 8,
  sources: {
    earth: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
  },
  layers: [
    {
      id: "ground",
      type: "background",
      paint: { "background-color": "#d7e7be" },
    },
    {
      id: "woods",
      source: "earth",
      "source-layer": "landcover",
      type: "fill",
      paint: { "fill-color": "#86c693" },
    },
    {
      id: "parks",
      source: "earth",
      "source-layer": "park",
      type: "fill",
      paint: { "fill-color": "#9ddb99" },
    },
    {
      id: "water",
      source: "earth",
      "source-layer": "water",
      type: "fill",
      paint: { "fill-color": "#55c3dd" },
    },
    {
      id: "streams",
      source: "earth",
      "source-layer": "waterway",
      type: "line",
      paint: { "line-color": "#55c3dd", "line-width": 5 },
    },
    ...["edge", "road"].map((id): StyleSpecification["layers"][number] => ({
      id,
      type: "line",
      source: "earth",
      "source-layer": "transportation",
      filter: ["==", "$type", "LineString"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": id === "edge" ? "#b7ad99" : "#fff4d5",
        "line-width": [
          "interpolate",
          ["exponential", 2],
          ["zoom"],
          14,
          1,
          19,
          [
            "+",
            id === "edge" ? 4 : 0,
            [
              "match",
              ["get", "class"],
              ["path", "track"],
              8,
              ["motorway", "primary", "trunk"],
              64,
              32,
            ],
          ],
        ],
      },
    })),
    {
      id: "homes",
      source: "earth",
      "source-layer": "building",
      type: "fill-extrusion",
      paint: {
        "fill-extrusion-height": ["coalesce", ["get", "render_height"], 9],
        "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
        "fill-extrusion-color": "#f5c6a5",
        "fill-extrusion-opacity": 0.82,
      },
    },
  ],
};

export function createWorld(center: Point) {
  const options = {
    container: "world",
    center,
    style,
    zoom: 17.6,
    pitch: 58,
    maxPitch: 85,
    interactive: false,
    attributionControl: false,
    canvasContextAttributes: { antialias: true },
  } satisfies MapOptions;
  //map libre can not do stuff above 90 degrees or else crash the client
  options.maxPitch = Math.min(options.maxPitch, 85);
  return new World(options);
}

export function pin(map: World, s: Stop) {
  const el = document.createElement("div");
  el.className = "pin";
  el.title = s.name;
  el.textContent = "✳";
  return new Marker({ element: el, anchor: "bottom" }).setLngLat(s).addTo(map);
}
