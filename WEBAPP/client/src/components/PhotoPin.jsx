import React, { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  LayersControl,
  GeoJSON,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import pipelineUrl from "../data/ibfpl-pipeline.geojson";

// Fix default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const PhotoPin = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  const latitude = parseFloat(queryParams.get("latitude"));
  const longitude = parseFloat(queryParams.get("longitude"));

  // Retrieve the base64 image data from localStorage
  const [imageBase64, setImageBase64] = useState("");
  const [user, setUser] = useState("");
  const [uploadDate, setUploadDate] = useState("");
  const [pipelineData, setPipelineData] = useState(null);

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

  useEffect(() => {
    const storedImage = localStorage.getItem("imageBase64");
    const storedUser = localStorage.getItem("user");
    const storedDate = localStorage.getItem("uploadDate");
    if (storedImage) {
      setImageBase64(storedImage);
      setUser(storedUser);
      setUploadDate(storedDate);
    }
  }, []);

  //   const imageBase64 = raw ? decodeURIComponent(raw).replace(/\s/g, "") : "";
  //   console.log("Image src:", `data:image/jpeg;base64,${imageBase64}`);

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
          📸 by :{" "}
          <strong>
            {user.charAt(0).toUpperCase() + user.slice(1).toLowerCase()}
          </strong>
        </p>
        <br />
        {new Date(uploadDate).toLocaleString()}
      </div>
      <MapContainer
        center={[latitude, longitude]}
        zoom={18}
        scrollWheelZoom={true}
        style={{ width: "100%", borderRadius: "10px" }}
        attributionControl={false}
      >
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
        <Marker position={[latitude, longitude]}>
          <Popup>
            {imageBase64 ? (
              <img
                src={`data:image/jpeg;base64,${imageBase64}`}
                alt="location"
                style={{ width: "100px", height: "auto", borderRadius: "8px" }}
              />
            ) : (
              <p>Loading image...</p>
            )}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default PhotoPin;
