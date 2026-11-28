import fs from "node:fs";

const CHAIN = /7-?eleven|統一超商|全家|family\s?mart|萊爾富|hi-?life|^ok|ok\s?mart|ok超商/i;

const raw = JSON.parse(fs.readFileSync("raw.json", "utf8"));

const stores = raw.elements
  .map((e) => {
    const t = e.tags ?? {};
    const label = [t.name, t["name:zh"], t["name:en"], t.brand, t["brand:zh"], t.operator]
      .filter(Boolean)
      .join(" ");
    return {
      id: e.id,
      name: t.name ?? t.brand ?? "超商",
      label,
      lat: e.lat ?? e.center?.lat,
      lon: e.lon ?? e.center?.lon,
    };
  })
  .filter((s) => s.lat && s.lon && CHAIN.test(s.label))
  .map(({ label, ...rest }) => rest);

fs.mkdirSync("data", { recursive: true });
fs.writeFileSync("data/stores.json", JSON.stringify(stores));
console.log("共", stores.length, "間");