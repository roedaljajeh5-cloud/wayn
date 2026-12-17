import React from "react";
import {MapContainer,TileLayer,Marker,Popup} from "react-leaflet";
import L from "leaflet";
const icon=new L.Icon({iconUrl:"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",iconRetinaUrl:"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",shadowUrl:"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",iconSize:[25,41],iconAnchor:[12,41]});
export default function ShopMap({shops}){
 const located=shops.filter(s=>Number.isFinite(Number(s.lat))&&Number.isFinite(Number(s.lng))&&s.lat!==""&&s.lng!=="");
 return <div className="map-wrap"><MapContainer center={[33.55,36.22]} zoom={14} scrollWheelZoom={false} className="leaflet-map">
  <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
  {located.map(s=><Marker key={s.id} position={[Number(s.lat),Number(s.lng)]} icon={icon}><Popup><b>{s.name}</b><br/>{s.address}<br/>{s.phone||""}</Popup></Marker>)}
 </MapContainer></div>;
}