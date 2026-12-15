import type { Rider, BacklineItem, MonitorMix, InputChannel, Musician, StageItem, VenueTier, Meta, TechnicalSpecs } from "@/types/rider";
import { EMPTY_RIDER, SCHEMA_VERSION } from "@/types/rider";

function asString(v: unknown, fallback = ""): string { return typeof v === "string" ? v : (v == null ? fallback : String(v)); }
function asNumber(v: unknown, fallback = 0): number { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : fallback; }
function asBool(v: unknown, fallback = false): boolean { return typeof v === "boolean" ? v : fallback; }

function normalizeBacklineItem(item: unknown): BacklineItem {
  if (typeof item === "string") return { id: uidFallback(), text: item, category: "general", source: "manual" };
  const o = (item && typeof item === "object") ? (item as Record<string, unknown>) : {};
  return {
    id: asString(o.id, uidFallback()),
    text: asString(o.text, asString(o.label, "")),
    category: asString(o.category, "general"),
    musicianId: o.musicianId ? asString(o.musicianId) : undefined,
    instrumentId: o.instrumentId ? asString(o.instrumentId) : undefined,
    provider: (o.provider === "venue" || o.provider === "banda") ? o.provider : undefined,
    qty: typeof o.qty === "number" ? o.qty : undefined,
    power220V: typeof o.power220V === "boolean" ? o.power220V : undefined,
    source: o.source === "auto" ? "auto" : "manual",
  };
}

function normalizeMonitor(m: unknown, idx: number): MonitorMix {
  const o = (m && typeof m === "object") ? (m as Record<string, unknown>) : {};
  return {
    id: asString(o.id, uidFallback()),
    name: asString(o.name, "Monitor"),
    type: asString(o.type, "wedge"),
    channels: Array.isArray(o.channels) ? o.channels as Array<string | number> : [],
    notes: o.notes ? asString(o.notes) : undefined,
    musicianId: o.musicianId ? asString(o.musicianId) : undefined,
    instrumentId: o.instrumentId ? asString(o.instrumentId) : undefined,
    mixNumber: typeof o.mixNumber === "number" ? o.mixNumber : idx + 1,
    stereo: typeof o.stereo === "boolean" ? o.stereo : false,
    provider: (o.provider === "venue" || o.provider === "banda" || o.provider === "a_definir") ? o.provider : "venue",
    wants: Array.isArray(o.wants) ? o.wants.map(String) : undefined,
  };
}

function inferLineType(mic: string, notes: string, source: string): InputChannel["lineType"] {
  const t = `${mic} ${notes} ${source}`.toLowerCase();
  if (t.includes("xrl directo") || t.includes("xlr directo") || t.includes("line out") || t.includes("linea")) return "line";
  if (t.includes(" di") || t.startsWith("di") || t.includes("di box") || t.includes("direct box") || t.includes("di activa") || t.includes("di pasiva")) return "di";
  return "mic";
}

function inferPhantom(mic: string, notes: string, lineType: InputChannel["lineType"], diType: InputChannel["diType"]): boolean {
  const t = `${mic} ${notes}`.toLowerCase();
  if (t.includes("condens")) return true;
  if (diType === "activa") return true;
  if (lineType === "line") return false;
  if (t.includes("phantom") || t.includes("+48")) return true;
  // common condensers
  if (/\b(c414|c451|km184|sm81|at2020|at4041|nt5|c1000|e614|p170|beta98h\/c)\b/.test(t)) return true;
  return false;
}

function inferStand(source: string, notes: string, mic: string, lineType: InputChannel["lineType"]): InputChannel["stand"] {
  const s = `${source} ${notes} ${mic}`.toLowerCase();
  if (lineType === "di" || lineType === "line") return "ninguno";
  if (s.includes("overhead") || s.includes("oh l") || s.includes("oh r")) return "boom_alto";
  if (s.includes("hi-hat") || s.includes("hihat") || s.includes("snare") || s.includes("caja")) return "corto";
  if (s.includes("amp") || s.includes("guit")) return "corto";
  if (s.includes("kick") || s.includes("bombo")) return "corto";
  if (s.includes("voz") || s.includes("vocal") || s.includes("sax") || s.includes("tromp") || s.includes("corneta") || s.includes("corno")) return "boom";
  if (s.includes("piano") || s.includes("room")) return "boom_alto";
  return "a_definir";
}

function inferDiType(mic: string, notes: string, lineType: InputChannel["lineType"]): InputChannel["diType"] {
  const t = `${mic} ${notes}`.toLowerCase();
  if (t.includes("xrl directo") || t.includes("xlr directo")) return "xrl_directo";
  if (lineType === "line") return "xrl_directo";
  if (lineType !== "di") return "ninguna";
  if (t.includes("pasiva") || t.includes("passive")) return "pasiva";
  if (t.includes("activa") || t.includes("active") || t.includes("radial") || t.includes("bss") || t.includes("countryman")) return "activa";
  // default DI as activa (safer general recommendation) but keep note
  return "activa";
}

function inferChannelKind(source: string, roleHint?: string): InputChannel["channelKind"] {
  const s = `${source} ${roleHint || ""}`.toLowerCase();
  if (s.includes("voz") || s.includes("vocal") || s.includes("coros")) return "vocal";
  if (s.includes("kick") || s.includes("snare") || s.includes("tom") || s.includes("oh ") || s.includes("overhead") || s.includes("hi-hat") || s.includes("hihat") || s.includes("drum") || s.includes("bateria")) return "drum";
  if (s.includes("perc") || s.includes("conga") || s.includes("timbal") || s.includes("bongo") || s.includes("shaker")) return "perc";
  if (s.includes("dj") || s.includes("track") || s.includes("secuencia") || s.includes("laptop")) return "dj";
  return "instrument";
}

function normalizeInput(i: unknown): InputChannel {
  const o = (i && typeof i === "object") ? (i as Record<string, unknown>) : {};
  const mic = asString(o.mic);
  const source = asString(o.source);
  const notes = asString(o.notes);
  const lineType = (o.lineType === "mic" || o.lineType === "line" || o.lineType === "di") ? o.lineType : inferLineType(mic, notes, source);
  const diType = (o.diType === "activa" || o.diType === "pasiva" || o.diType === "xrl_directo" || o.diType === "ninguna") ? o.diType : inferDiType(mic, notes, lineType);
  const phantom = typeof o.phantom === "boolean" ? o.phantom : inferPhantom(mic, notes, lineType, diType);
  const stand = (typeof o.stand === "string" ? o.stand : inferStand(source, notes, mic, lineType)) as InputChannel["stand"];
  return {
    id: asString(o.id, uidFallback()),
    channel: asNumber(o.channel, 0),
    source,
    mic,
    provider: asString(o.provider, "venue"),
    position: asString(o.position),
    notes,
    musicianId: asString(o.musicianId),
    instrumentId: asString(o.instrumentId),
    phantom,
    stand,
    diType,
    lineType,
    channelKind: (typeof o.channelKind === "string" ? o.channelKind : inferChannelKind(source)) as InputChannel["channelKind"],
    sourceKey: o.sourceKey ? asString(o.sourceKey) : undefined,
    capture: o.capture ? asString(o.capture) : undefined,
    orderHint: typeof o.orderHint === "number" ? o.orderHint : undefined,
    locked: asBool(o.locked, false),
    customEdited: asBool(o.customEdited, false),
    origin: (o.origin === "manual" || o.origin === "generated" || o.origin === "preset") ? o.origin : "preset",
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
    powerDrop: typeof o.powerDrop === "boolean" ? o.powerDrop : undefined,
  };
}

function normalizeMusician(m: unknown): Musician {
  const o = (m && typeof m === "object") ? (m as Record<string, unknown>) : {};
  const instruments = Array.isArray(o.instruments) ? o.instruments.map((ins) => {
    const io = (ins && typeof ins === "object") ? (ins as Record<string, unknown>) : {};
    const config = (io.config && typeof io.config === "object") ? { ...(io.config as Record<string, any>) } : {};
    let role = asString(io.role, "").trim();
    let instrument = asString(io.instrument, "").trim();
    const badRole = !role || ["instrumento", "instrument", "otro_instrumento"].includes(role.toLowerCase());
    const badInst = !instrument || ["standard", "std", "default"].includes(instrument.toLowerCase());
    if (badRole && badInst) {
      role = "guitarra";
      instrument = "electrica";
      if (!config.capture) config.capture = "amp_mic_mono";
    } else {
      if (!role) role = "otro";
      if (!instrument) instrument = "custom";
    }
    return {
      id: asString(io.id, uidFallback()),
      role,
      instrument,
      config,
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
  const metaRaw = (d.meta && typeof d.meta === "object") ? (d.meta as Record<string, unknown>) : {};
  const techRaw = (d.technicalSpecs && typeof d.technicalSpecs === "object") ? (d.technicalSpecs as Record<string, unknown>) : undefined;
  const venueTier: VenueTier = (metaRaw.venueTier === "autogestionado" || metaRaw.venueTier === "festival") ? metaRaw.venueTier : "club";
  const meta: Meta = {
    schemaVersion: SCHEMA_VERSION,
    app: "vizcoso-rider",
    presetId: metaRaw.presetId ? asString(metaRaw.presetId) : undefined,
    venueTier,
    createdWith: metaRaw.createdWith ? asString(metaRaw.createdWith) : "vizcoso-rider",
  };
  const technicalSpecs: TechnicalSpecs | undefined = techRaw ? {
    fohConsoleMin: techRaw.fohConsoleMin ? asString(techRaw.fohConsoleMin) : undefined,
    fohConsolePreferred: techRaw.fohConsolePreferred ? asString(techRaw.fohConsolePreferred) : undefined,
    monitorsConsole: techRaw.monitorsConsole ? asString(techRaw.monitorsConsole) : undefined,
    paNotes: techRaw.paNotes ? asString(techRaw.paNotes) : undefined,
    totalPower220V: techRaw.totalPower220V ? asString(techRaw.totalPower220V) : undefined,
    powerOutlets: techRaw.powerOutlets ? asString(techRaw.powerOutlets) : undefined,
    soundcheckMinutes: typeof techRaw.soundcheckMinutes === "number" ? techRaw.soundcheckMinutes : undefined,
    stagehands: techRaw.stagehands ? asString(techRaw.stagehands) : undefined,
    generalNotes: techRaw.generalNotes ? asString(techRaw.generalNotes) : undefined,
  } : { generalNotes: "" };
  return {
    ...d, // preserve unknown top-level fields
    meta,
    artist: {
      name: asString(artist.name),
      contact: asString(artist.contact),
      date: asString(artist.date),
      version: asString(artist.version, "1"),
      description: asString(artist.description),
      eventName: artist.eventName ? asString(artist.eventName) : undefined,
      contactName: artist.contactName ? asString(artist.contactName) : undefined,
      phone: artist.phone ? asString(artist.phone) : undefined,
      email: artist.email ? asString(artist.email) : undefined,
      logo: (artist.logo && typeof artist.logo === "object") ? (artist.logo as any) : null,
    },
    lineup: Array.isArray(d.lineup) ? d.lineup.map(normalizeMusician) : [],
    stagePlot: {
      preset: asString(stage.preset, "club"),
      width: asNumber(stage.width, 800),
      height: asNumber(stage.height, 500),
      items: Array.isArray(stage.items) ? stage.items.map(normalizeStageItem) : [],
    },
    inputList: Array.isArray(d.inputList) ? d.inputList.map(normalizeInput) : [],
    monitors: Array.isArray(d.monitors) ? d.monitors.map((m, i) => normalizeMonitor(m, i)) : [],
    backline: {
      bandItems: Array.isArray(bl.bandItems) ? bl.bandItems.map(normalizeBacklineItem) : [],
      venueItems: Array.isArray(bl.venueItems) ? bl.venueItems.map(normalizeBacklineItem) : [],
    },
    technicalSpecs,
    createdAt: d.createdAt ? asString(d.createdAt) : undefined,
    updatedAt: d.updatedAt ? asString(d.updatedAt) : undefined,
  };
}

export function serializeRider(rider: Rider): Rider {
  return {
    ...rider,
    meta: { schemaVersion: SCHEMA_VERSION, app: "vizcoso-rider", venueTier: rider.meta?.venueTier || "club", presetId: rider.meta?.presetId, createdWith: rider.meta?.createdWith || "vizcoso-rider" },
    updatedAt: new Date().toISOString(),
    createdAt: rider.createdAt || new Date().toISOString(),
  };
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
