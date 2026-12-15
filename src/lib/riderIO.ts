import type { Rider, BacklineItem, MonitorMix, InputChannel, Musician, StageItem } from "@/types/rider";
import { EMPTY_RIDER } from "@/types/rider";

function asString(v: unknown, fallback = ""): string { return typeof v === "string" ? v : (v == null ? fallback : String(v)); }
function asNumber(v: unknown, fallback = 0): number { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : fallback; }

function normalizeBacklineItem(item: unknown): BacklineItem {
  if (typeof item === "string") return { id: uidFallback(), text: item, category: "general" };
  const o = (item && typeof item === "object") ? (item as Record<string, unknown>) : {};
  return {
    id: asString(o.id, uidFallback()),
    text: asString(o.text, asString(o.label, "")),
    category: asString(o.category, "general"),
    musicianId: o.musicianId ? asString(o.musicianId) : undefined,
    instrumentId: o.instrumentId ? asString(o.instrumentId) : undefined,
  };
}

function normalizeMonitor(m: unknown): MonitorMix {
  const o = (m && typeof m === "object") ? (m as Record<string, unknown>) : {};
  return {
    id: asString(o.id, uidFallback()),
    name: asString(o.name, "Monitor"),
    type: asString(o.type, "wedge"),
    channels: Array.isArray(o.channels) ? o.channels as Array<string | number> : [],
    notes: o.notes ? asString(o.notes) : undefined,
    musicianId: o.musicianId ? asString(o.musicianId) : undefined,
    instrumentId: o.instrumentId ? asString(o.instrumentId) : undefined,
  };
}

function normalizeInput(i: unknown): InputChannel {
  const o = (i && typeof i === "object") ? (i as Record<string, unknown>) : {};
  return {
    id: asString(o.id, uidFallback()),
    channel: asNumber(o.channel, 0),
    source: asString(o.source),
    mic: asString(o.mic),
    provider: asString(o.provider, "venue"),
    position: asString(o.position),
    notes: asString(o.notes),
    musicianId: asString(o.musicianId),
    instrumentId: asString(o.instrumentId),
  };
}

function normalizeStageItem(i: unknown): StageItem {
  const o = (i && typeof i === "object") ? (i as Record<string, unknown>) : {};
  return {
    id: asString(o.id, uidFallback()),
    type: asString(o.type, "mic-vocal"),
    x: asNumber(o.x, 0),
    y: asNumber(o.y, 0),
    rotation: asNumber(o.rotation, 0),
    label: asString(o.label, ""),
    scaleX: asNumber(o.scaleX, 1),
    scaleY: asNumber(o.scaleY, 1),
  };
}

function normalizeMusician(m: unknown): Musician {
  const o = (m && typeof m === "object") ? (m as Record<string, unknown>) : {};
  const instruments = Array.isArray(o.instruments) ? o.instruments.map((ins) => {
    const io = (ins && typeof ins === "object") ? (ins as Record<string, unknown>) : {};
    return {
      id: asString(io.id, uidFallback()),
      role: asString(io.role, "instrumento"),
      instrument: asString(io.instrument, "standard"),
      config: (io.config && typeof io.config === "object") ? (io.config as Record<string, any>) : {},
    };
  }) : [];
  return { id: asString(o.id, uidFallback()), name: asString(o.name), instruments };
}

let _uid = 0;
function uidFallback() { _uid += 1; return `id_${Date.now().toString(36)}_${_uid}`; }

export function parseRider(json: string): Rider {
  const data = JSON.parse(json);
  const d = (data && typeof data === "object") ? (data as Record<string, unknown>) : {};
  const artist = (d.artist && typeof d.artist === "object") ? (d.artist as Record<string, unknown>) : {};
  const stage = (d.stagePlot && typeof d.stagePlot === "object") ? (d.stagePlot as Record<string, unknown>) : {};
  const bl = (d.backline && typeof d.backline === "object") ? (d.backline as Record<string, unknown>) : {};
  return {
    ...d, // preserve unknown top-level fields
    artist: {
      name: asString(artist.name),
      contact: asString(artist.contact),
      date: asString(artist.date),
      version: asString(artist.version, "1"),
      description: asString(artist.description),
    },
    lineup: Array.isArray(d.lineup) ? d.lineup.map(normalizeMusician) : [],
    stagePlot: {
      preset: asString(stage.preset, "club"),
      width: asNumber(stage.width, 800),
      height: asNumber(stage.height, 500),
      items: Array.isArray(stage.items) ? stage.items.map(normalizeStageItem) : [],
    },
    inputList: Array.isArray(d.inputList) ? d.inputList.map(normalizeInput) : [],
    monitors: Array.isArray(d.monitors) ? d.monitors.map(normalizeMonitor) : [],
    backline: {
      bandItems: Array.isArray(bl.bandItems) ? bl.bandItems.map(normalizeBacklineItem) : [],
      venueItems: Array.isArray(bl.venueItems) ? bl.venueItems.map(normalizeBacklineItem) : [],
    },
    createdAt: d.createdAt ? asString(d.createdAt) : undefined,
    updatedAt: d.updatedAt ? asString(d.updatedAt) : undefined,
  };
}

export function serializeRider(rider: Rider): Rider {
  // ensure updatedAt/createdAt present; keep everything else as-is
  return { ...rider, updatedAt: new Date().toISOString(), createdAt: rider.createdAt || new Date().toISOString() };
}

export function downloadRider(rider: Rider) {
  const stamp = new Date().toISOString().slice(0, 10);
  const safe = (rider.artist.name || "rider").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "rider";
  const name = `rider-${safe}-${stamp}.json`;
  const payload = serializeRider(rider);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export function readRiderFile(file: File): Promise<Rider> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => { try { resolve(parseRider(String(reader.result))); } catch (e) { reject(e); } };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
