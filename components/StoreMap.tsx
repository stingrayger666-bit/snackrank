"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

type Store = { id: number; name: string; lat: number; lon: number };

const DEFAULT_CENTER: [number, number] = [25.033, 121.5654]; // 定位失敗時的預設位置
const RADIUS = 1000; // 公尺

const BRANDS: Record<string, string> = {
  "7-Eleven": "#f97316",
  全家: "#16a34a",
  萊爾富: "#dc2626",
  OK: "#7c3aed",
  其他: "#6b7280",
};

function getBrand(name: string) {
  if (/7-?eleven|統一超商/i.test(name)) return "7-Eleven";
  if (/全家|family\s?mart/i.test(name)) return "全家";
  if (/萊爾富|hi-?life/i.test(name)) return "萊爾富";
  if (/^ok|ok\s?mart|ok超商/i.test(name)) return "OK";
  return "其他";
}

export default function StoreMap() {
  const [center, setCenter] = useState<[number, number] | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setCenter([pos.coords.latitude, pos.coords.longitude]),
      () => setCenter(DEFAULT_CENTER)
    );
  }, []);

  useEffect(() => {
    if (!center) return;
    setStatus("loading");
      const lat = center[0].toFixed(3);
      const lon = center[1].toFixed(3);
      fetch(`/api/stores?lat=${lat}&lon=${lon}&r=${RADIUS}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) {
          setStores(d);
          setStatus("done");
        } else {
          setStatus("error");
        }
      })
      .catch(() => setStatus("error"));
  }, [center]);

  if (!center) return <p>正在取得你的位置…</p>;

  const counts: Record<string, number> = {};
  stores.forEach((s) => {
    const b = getBrand(s.name);
    counts[b] = (counts[b] ?? 0) + 1;
  });

  return (
    <div>
      <p style={{ margin: "0 0 0.75rem", fontWeight: 600 }}>
        {status === "loading" && "正在尋找附近超商…"}
        {status === "error" && "載入超商資料失敗,請稍後再試"}
        {status === "done" && `${RADIUS / 1000} 公里內共找到 ${stores.length} 間超商`}
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem", marginBottom: "0.75rem", fontSize: "0.9rem" }}>
        {Object.entries(BRANDS)
          .filter(([brand]) => brand !== "其他" || counts["其他"])
          .map(([brand, color]) => (
            <span key={brand} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: color, display: "inline-block" }} />
              {brand}
              {status === "done" && ` (${counts[brand] ?? 0})`}
            </span>
          ))}
      </div>

      <MapContainer center={center} zoom={15} style={{ height: 500, width: "100%", borderRadius: 16 }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CircleMarker center={center} radius={9} pathOptions={{ color: "#1d4ed8", fillColor: "#3b82f6", fillOpacity: 0.9 }}>
          <Popup>你的位置</Popup>
        </CircleMarker>
        {stores.map((s) => {
          const color = BRANDS[getBrand(s.name)];
          return (
            <CircleMarker
              key={s.id}
              center={[s.lat, s.lon]}
              radius={7}
              pathOptions={{ color, fillColor: color, fillOpacity: 0.85 }}
            >
              <Popup>{s.name}</Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}