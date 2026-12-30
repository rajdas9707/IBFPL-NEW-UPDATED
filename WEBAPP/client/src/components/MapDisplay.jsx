import React, { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  GeoJSON,
  LayersControl,
} from "react-leaflet";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useRoutes } from "react-router-dom";
import MarkerComponent from "./MarkerComponent";
import "./map.css";
import pipelineUrl from "../data/ibfpl-pipeline.geojson";
// array of lat and long

// Fix for default marker icon
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Create other users icon with different color
const otherUserIcon = L.icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function MapDisplay() {
  // const [position, setPosition] = useState(null);
  // const [pos, setPos] = useState({});
  const [otherUsers, setOtherUsers] = useState({});
  const { token, user, isAdmin, userId } = useAuth();
  const [socket, setSocket] = useState(null);
  const [position, setPosition] = useState(null);
  const [pipelineData, setPipelineData] = useState(null);
  var lastPosition = null;
  // const map = useMap();
  // console.log(JSON.stringify(user));

  const toRadians = (degrees) => (degrees * Math.PI) / 180;

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371000; // Earth's radius in meters
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in meters
  };
  const distanceThreshold = 1; // Minimum movement (in meters) before updating
  // const URL="https://mqq4krkq-3001.inc1.devtunnels.ms"
  const URL = "/";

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

  // Filter pipeline route
  const pipelineRouteData = {
    type: "FeatureCollection",
    features: (pipelineData?.features || []).filter(
      (feature) =>
        feature?.geometry?.type === "LineString" && !feature.properties?.name,
    ),
  };

  // Filter pipeline points
  const pipelinePointsData = {
    type: "FeatureCollection",
    features: (pipelineData?.features || []).filter(
      (feature) => feature?.geometry?.type === "Point",
    ),
  };
  useEffect(() => {
    const newSocket = io(URL, {
      // transports: ["websocket"], // Ensure WebSocket transport
      auth: { token, isAdmin },
    });
    // console.log("stest");

    newSocket.on("connect", () => {
      console.log("Connected to socket server");
    });

    newSocket.on("userLocations", (users) => {
      // console.log("userLocations: " + JSON.stringify(users));
      // const mobileUsers = users.filter((user) => user !== null);
      setOtherUsers(users);

      // console.log("otherUsers", users);
    });

    setSocket(newSocket);

    return () => newSocket.close();
  }, [token]);

  // useEffect(() => {
  //   const success = (newPosition) => {
  //     const newPos = {
  //       lat: newPosition.coords.latitude,
  //       lng: newPosition.coords.longitude,
  //     };

  //     console.log("watchPosition", lastPosition);

  //     // console.log("distance: " + distance);

  //     // console.log("distance", distance);
  //     setPosition(newPos);
  //     // setPos(newPos);
  //     if (!lastPosition) {
  //       console.log("brand new");
  //       socket.emit("updateLocation", newPos);
  //       lastPosition = newPos;
  //     }
  //     const distance = getDistance(
  //       lastPosition.lat,
  //       lastPosition.lng,
  //       newPos.lat,
  //       newPos.lng
  //     );
  //     if (distance > distanceThreshold) {
  //       console.log("distnace new");

  //       socket.emit("updateLocation", newPos);
  //       lastPosition = newPos;
  //     }
  //   };

  //   // let distance = 0;
  //   if (!isAdmin) {
  //     const watchId = navigator.geolocation.watchPosition(
  //       success,

  //       (error) => {
  //         console.error("Error getting location:", error);
  //       },
  //       {
  //         enableHighAccuracy: true,
  //         timeout: 300000,
  //         maximumAge: 60000,
  //       }
  //     );

  //     return () => navigator.geolocation.clearWatch(watchId);
  //   }
  // }, [socket, isAdmin]);

  const ChangeView = ({ center }) => {
    console.log("center", center);

    const map = useMap();
    useEffect(() => {
      map.setView(center, map.getZoom()); // Keep the same zoom level
    }, [center, map]);

    return null;
  };
  // console.log("otherUsers", otherUsers);

  return (
    <div className="map-container">
      <MapContainer
        // center={[51.505, -0.09]}
        zoom={13}
        style={{ width: "100%", height: "100%" }}
        center={[26.6600448, 88.3687424]}
        noWrap={true}
        attributionControl={false}
      >
        {/* <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /> */}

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

        {/* IBFPL Pipeline Route */}
        {pipelineData && (
          <>
            <GeoJSON
              data={pipelineRouteData}
              style={{
                color: "#ff0000",
                weight: 5,
                opacity: 0.9,
              }}
            />

            <GeoJSON
              data={pipelinePointsData}
              pointToLayer={(feature, latlng) =>
                L.circleMarker(latlng, {
                  radius: 3,
                  color: "#ffffff",
                  weight: 1,
                  fillColor: "#0066ff",
                  fillOpacity: 0.9,
                })
              }
              onEachFeature={(feature, layer) => {
                layer.bindPopup(
                  `<b>${feature.properties?.name || "Pipeline Point"}</b>`,
                );
              }}
            />
          </>
        )}

        {/* Current user marker */}
        {/* <Marker position={[position.lat, position.lng]} icon={icon}>
            <Popup>{user}</Popup>
          </Marker> */}

        {/* Other users markers */}
        {Object.entries(otherUsers).map(([userId, pos]) => (
          // <div key={userId}>
          <>
            {pos && (
              <MarkerComponent
                otherUserIcon={otherUserIcon}
                userId={userId}
                pos={pos}
              />
            )}
            {pos && <ChangeView center={pos} />}
          </>
          // </div>
        ))}
      </MapContainer>
    </div>
  );
  // return (
  //   <MapContainer
  //     style={{ width: "100%", height: "500px" }}
  //     center={[51.505, -0.09]}
  //     zoom={13}
  //   >
  //     <TileLayer
  //       url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  //       attribution="&copy; OpenStreetMap contributors"
  //       noWrap={true}
  //     />
  //   </MapContainer>
  // );

  // if (!position) {
  //   return (
  //     <div className="map-loading">
  //       <div className="loading-text">Getting your location...</div>
  //     </div>
  //   );
  // }
}
// return (
//   <div className="map-container">
//     <MapContainer
//       center={[position.lat, position.lng]}
//       zoom={13}
//       style={{ height: "100%", width: "100%" }}
//     >
//       <TileLayer
//         attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
//         url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//       />

//       {/* Current user marker */}
//       <Marker position={[position.lat, position.lng]} icon={icon}>
//         <Popup>{user}</Popup>
//       </Marker>

//       {/* Other users markers */}
//       {Object.entries(otherUsers).map(([userId, pos]) => (
//         <Marker
//           key={userId}
//           position={[pos.lat, pos.lng]}
//           icon={otherUserIcon}
//         >
//           <Popup>Other User</Popup>
//         </Marker>
//       ))}
//     </MapContainer>
//   </div>
// );

export default MapDisplay;
