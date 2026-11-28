import { NextResponse } from "next/server";
import stores from "@/data/stores.json";

type Store = { id: number; name: string; lat: number; lon: number };

function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat"));
  const lon = Number(searchParams.get("lon"));
  const radius = Math.min(Number(searchParams.get("r") ?? 1000), 3000);

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json({ error: "bad params" }, { status: 400 });
  }

  const nearby = (stores as Store[])
    .map((s) => ({ ...s, d: distanceMeters(lat, lon, s.lat, s.lon) }))
    .filter((s) => s.d <= radius)
    .sort((a, b) => a.d - b.d)
    .slice(0, 100)
    .map(({ d, ...s }) => s);

  return NextResponse.json(nearby);
}