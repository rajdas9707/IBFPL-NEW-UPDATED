import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MapContainer, TileLayer, LayersControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-polylinedecorator";
import L from "leaflet";
import { useMap, GeoJSON } from "react-leaflet";
import pipelineUrl from "../data/ibfpl-pipeline.geojson";

function Path() {
  const location = useLocation();
  const { points, userName, date } = location.state || {};
  const [pipelineData, setPipelineData] = useState(null);

  const coordinates = Array.isArray(points)
    ? points.map((item) => [item.lat, item.lng])
    : [];

  useEffect(() => {
    fetch(pipelineUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load pipeline GeoJSON");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Pipeline loaded:", data.features.length);
        setPipelineData(data);
      })
      .catch((error) => {
        console.error("Pipeline loading error:", error);
      });
  }, []);

  const pipelineRouteData = {
    type: "FeatureCollection",
    features: (pipelineData?.features || []).filter(
      (feature) =>
        feature?.geometry?.type === "LineString" && !feature.properties?.name,
    ),
  };

  const pipelinePointsData = {
    type: "FeatureCollection",
    features: (pipelineData?.features || []).filter(
      (feature) => feature?.geometry?.type === "Point",
    ),
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100%",
        margin: " auto",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 8px 20px rgba(0, 0, 0, 0.1)",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          background: "#fff",
          padding: "10px 14px",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          fontSize: "14px",
          color: "#333",
          zIndex: 999,
          textAlign: "right",
        }}
      >
        <p style={{ textAlign: "center" }}>
          📍 by :{" "}
          <strong>
            {userName.charAt(0).toUpperCase() + userName.slice(1).toLowerCase()}
          </strong>
        </p>
        <br />
        {new Date(date).toLocaleString()}
      </div>

      {coordinates.length > 0 ? (
        <MapContainer
          zoom={19}
          center={coordinates[0]}
          style={{ width: "100%", height: "100%" }}
          noWrap={true}
          attributionControl={false}
        >
          {/* <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /> */}
          /
          <LayersControl position="topright">
            {/* Street Map */}
            <LayersControl.BaseLayer checked name="Street Map">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap &copy; CARTO"
                maxZoom={20}
              />
            </LayersControl.BaseLayer>

            {/* Satellite Map */}
            <LayersControl.BaseLayer name="Satellite View">
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                attribution="Tiles &copy; Esri"
                maxZoom={19}
              />
            </LayersControl.BaseLayer>
          </LayersControl>
          {/* Pipeline */}
          {pipelineData && (
            <>
              <GeoJSON
                data={pipelineRouteData}
                style={{
                  color: "red",
                  weight: 5,
                }}
              />

              <GeoJSON
                data={pipelinePointsData}
                pointToLayer={(feature, latlng) =>
                  L.circleMarker(latlng, {
                    radius: 3,
                    color: "white",
                    fillColor: "blue",
                    fillOpacity: 0.9,
                  })
                }
              />
            </>
          )}
          <PolylineWithArrows positions={coordinates} />
        </MapContainer>
      ) : (
        <p style={{ textAlign: "center", marginTop: "80px", color: "#888" }}>
          No path data available.
        </p>
      )}
    </div>
  );
}

// ⬇ Insert the arrowed dotted polyline here
function PolylineWithArrows({ positions }) {
  const map = useMap();

  React.useEffect(() => {
    if (!positions || positions.length < 2) return;

    // Base polyline (invisible)
    const polyline = L.polyline(positions, {
      color: "#3498db",
      weight: 0,
    }).addTo(map);

    // Arrow + dotted line
    const decorator = L.polylineDecorator(polyline, {
      patterns: [
        {
          offset: 0,
          repeat: "10px",
          symbol: L.Symbol.dash({ pixelSize: 4 }),
        },
        {
          offset: "5%",
          repeat: "60px",
          symbol: L.Symbol.arrowHead({
            pixelSize: 12,
            pathOptions: {
              color: "green",
              fillOpacity: 1,
              weight: 2,
            },
          }),
        },
      ],
    }).addTo(map);

    // 🟢 Start marker with always-open popup
    const startMarker = L.circleMarker(positions[0], {
      color: "green",
      fillColor: "green",
      fillOpacity: 1,
      radius: 6,
    })
      .addTo(map)
      .bindPopup("Start", {
        autoClose: false,
        closeOnClick: false,
        closeButton: true,
      })
      .openPopup();

    // 🔴 End marker with always-open popup
    const endMarker = L.circleMarker(positions[positions.length - 1], {
      color: "red",
      fillColor: "red",
      fillOpacity: 1,
      radius: 6,
    })
      .addTo(map)
      .bindPopup("End", {
        autoClose: false,
        closeOnClick: false,
        closeButton: true,
      })
      .openPopup();

    return () => {
      map.removeLayer(polyline);
      map.removeLayer(decorator);
      map.removeLayer(startMarker);
      map.removeLayer(endMarker);
    };
  }, [map, positions]);

  return null;
}

export default Path;
