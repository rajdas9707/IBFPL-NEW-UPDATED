import React from "react";
import { Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

function MarkerComponent({ otherUserIcon, userId, pos }) {
  // console.log("marker", pos);
  const latlongarr = [
    { lat: 21.6600448, lng: 82.3687424 },
    { lat: 22.6600448, lng: 88.3687424 },
    { lat: 23.6600448, lng: 55.3687424 },
    { lat: 24.6600448, lng: 88.3687424 },
  ];
  const map = useMap();

  // if (!userMarker) {
  //   userMarker = L.marker([lat, lng]).addTo(map);
  // } else {
  //   userMarker.setLatLng([pos, lng]);
  // }

  // Pan to new location without affecting zoom
  map.panTo([pos.lat, pos.lng]);

  // const [zoom, setZoom] = useState(13); // Default zoom level

  // var polyline = L.polyline(latlongarr, { color: "red" }).addTo(map);
  // map.fitBounds(polyline.getBounds());
  // console.log("pos", pos);

  return (
    <Marker key={userId} position={[pos.lat, pos.lng]} icon={otherUserIcon}>
      <Popup>Other User</Popup>
    </Marker>
  );
}

export default MarkerComponent;
