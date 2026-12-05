import { useEffect, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";

const km = (a, b, c, d) => {
  const r = (x) => (x * Math.PI) / 180;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};

function Recenter({ pos }) {
  const map = useMap();
  useEffect(() => { map.setView(pos, 13); }, [pos, map]);
  return null;
}

export default function HospitalMap({ urgent }) {
  const [pos, setPos] = useState(null);
  const [places, setPlaces] = useState([]);
  const [state, setState] = useState("idle"); // idle | locating | loading | done | denied | error

  const find = () => {
    if (!navigator.geolocation) return setState("denied");
    setState("locating");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const p = [coords.latitude, coords.longitude];
        setPos(p);
        setState("loading");
        try {
          // OpenStreetMap Overpass API: free, no API key needed
          const q = `[out:json][timeout:25];(node["amenity"="hospital"](around:8000,${p[0]},${p[1]});way["amenity"="hospital"](around:8000,${p[0]},${p[1]});node["amenity"="clinic"]["healthcare:speciality"~"dermatology"](around:8000,${p[0]},${p[1]}););out center 25;`;
          const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: "data=" + encodeURIComponent(q) });
          const json = await res.json();
          const list = json.elements
            .map((e) => {
              const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
              return lat && lon ? { id: e.id, name: e.tags?.name || "Hospital (name not listed)", lat, lon, d: km(p[0], p[1], lat, lon) } : null;
            })
            .filter(Boolean)
            .sort((a, b) => a.d - b.d)
            .slice(0, 12);
          setPlaces(list);
          setState("done");
        } catch {
          setState("error");
        }
      },
      () => setState("denied"),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  useEffect(() => { if (urgent) find(); }, [urgent]); // auto-locate when result is high risk

  const gm = (q) => `https://www.google.com/maps/search/${encodeURIComponent(q)}`;

  return (
    <div className="panel maps">
      <h3>Nearby hospitals and skin doctors</h3>
      <div className="row">
        {state === "idle" && <button className="btn" onClick={find}>Find hospitals near me</button>}
        <a className="btn ghost" href={gm("dermatologist near me")} target="_blank" rel="noreferrer">Dermatologists on Google Maps</a>
        <a className="btn ghost" href={gm("hospital near me")} target="_blank" rel="noreferrer">Hospitals on Google Maps</a>
      </div>

      {state === "locating" && <p className="note">Getting your location…</p>}
      {state === "loading" && <p className="note">Searching for hospitals within 8 km…</p>}
      {state === "denied" && <p className="error">Location is blocked. Allow location in your browser, or use the Google Maps buttons above.</p>}
      {state === "error" && <p className="error">Could not load hospitals. Use the Google Maps buttons above.</p>}
      {state === "done" && places.length === 0 && <p className="note">No hospitals found within 8 km. Try the Google Maps buttons above.</p>}

      {pos && state === "done" && places.length > 0 && (
        <>
          <div className="map-wrap">
            <MapContainer center={pos} zoom={13} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
              <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Recenter pos={pos} />
              <CircleMarker center={pos} radius={9} pathOptions={{ color: "#1d4ed8", fillColor: "#3b82f6", fillOpacity: 0.9 }}>
                <Popup>You are here</Popup>
              </CircleMarker>
              {places.map((h) => (
                <CircleMarker key={h.id} center={[h.lat, h.lon]} radius={8} pathOptions={{ color: "#9b1c1c", fillColor: "#dc2626", fillOpacity: 0.9 }}>
                  <Popup>{h.name}<br />{h.d.toFixed(1)} km away</Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
          <ul className="hospitals">
            {places.map((h) => (
              <li key={h.id}>
                <div><strong>{h.name}</strong><span>{h.d.toFixed(1)} km away</span></div>
                <a className="btn small" target="_blank" rel="noreferrer"
                   href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}`}>Directions</a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
