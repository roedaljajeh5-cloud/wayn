import React from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents
} from "react-leaflet";

import L from "leaflet";

const icon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function MapClick({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect({
        lat: e.latlng.lat,
        lng: e.latlng.lng
      });
    }
  });

  return null;
}

export default function LocationPicker({ lat, lng, onChange }) {
  const hasLocation =
    lat !== "" &&
    lng !== "" &&
    Number.isFinite(Number(lat)) &&
    Number.isFinite(Number(lng));

  const position = hasLocation
    ? [Number(lat), Number(lng)]
    : null;

  return (
    <div className="map-wrap">
      <MapContainer
        center={position || [33.55, 36.22]}
        zoom={position ? 17 : 14}
        scrollWheelZoom={false}
        className="leaflet-map"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClick onSelect={onChange} />

        {position && (
          <Marker position={position} icon={icon}>
            <Popup>موقع المحل المحدد</Popup>
          </Marker>
        )}
      </MapContainer>

      <p>
        اضغط على الخريطة لتحديد موقع المحل.
      </p>
    </div>
  );
}