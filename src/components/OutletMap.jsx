import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Icon } from "leaflet";
import "leaflet/dist/leaflet.css";

const pin = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export function OutletMap({ outlets }) {
  const center =
    outlets.length > 0
      ? [
          outlets.reduce((s, o) => s + o.lat, 0) / outlets.length,
          outlets.reduce((s, o) => s + o.lng, 0) / outlets.length,
        ]
      : [-2.5, 118];

  return (
    <div className="h-[320px] w-full overflow-hidden rounded-xl border border-slate-200 shadow-sm sm:h-[400px]">
      <MapContainer
        center={center}
        zoom={outlets.length ? 6 : 4}
        className="h-full w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {outlets.map((o) => (
          <Marker key={o.id} position={[o.lat, o.lng]} icon={pin}>
            <Popup>
              <strong>{o.name}</strong>
              <br />
              {o.address}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
