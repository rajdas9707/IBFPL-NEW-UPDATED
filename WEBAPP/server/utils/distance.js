const turf = require("@turf/turf");

const distanceBetweenTwoLatLng = (last, current) => {
  const latLngLast = turf.point([last.lng, last.lat]);
  const latLngCurrent = turf.point([current.lng, current.lat]);
  const distanceInMeters = turf.distance(latLngLast, latLngCurrent, {
    units: "meters",
  });
  return distanceInMeters;
};
module.exports = { distanceBetweenTwoLatLng };
