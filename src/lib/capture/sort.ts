import type { InputChannel, Rider } from "@/types/rider";

const KIND_PRIORITY: Record<string, number> = {
  drum: 10,
  perc: 20,
  bass: 30, // handled with instrument detection
  guitar: 40,
  keys: 50,
  winds: 60,
  dj: 70,
  vocal: 80,
  other: 90,
  instrument: 45,
};

function detectFamily(ch: InputChannel): keyof typeof KIND_PRIORITY | "bass" | "guitar" | "keys" | "winds" {
  const s = `${ch.source} ${ch.channelKind || ""} ${ch.capture || ""}`.toLowerCase();
  if (s.includes("kick") || s.includes("snare") || s.includes("tom") || s.includes("oh ") || s.includes("overhead") || s.includes("hi-hat") || s.includes("hihat") || s.includes("ride") || s.includes("drum") || s.includes("bateria")) return "drum";
  if (s.includes("perc") || s.includes("conga") || s.includes("timbal") || s.includes("bongo") || s.includes("cajon")) return "perc";
  if (s.includes("bajo") || s.includes("bass")) return "bass";
  if (s.includes("guit")) return "guitar";
  if (s.includes("tecl") || s.includes("key") || s.includes("piano") || s.includes("synth") || s.includes("organo")) return "keys";
  if (s.includes("saxo") || s.includes("tromp") || s.includes("tromb") || s.includes("brass") || s.includes("viento") || s.includes("horn") || s.includes("flauta")) return "winds";
  if (s.includes("dj") || s.includes("secuen") || s.includes("track") || s.includes("laptop")) return "dj";
  if (s.includes("voz") || s.includes("vocal") || s.includes("coros") || s.includes("lead")) return "vocal";
  return "other";
}

function familyPriority(ch: InputChannel): number {
  const f = detectFamily(ch);
  return KIND_PRIORITY[f] ?? 90;
}

function withinDrumOrder(source: string): number {
  const s = source.toLowerCase();
  if (s.includes("kick in")) return 1;
  if (s.includes("kick")) return 0;
  if (s.includes("snare bottom")) return 3;
  if (s.includes("snare")) return 2;
  if (s.includes("hi-hat") || s.includes("hihat")) return 4;
  if (s.includes("tom 1") || s.includes("tom alto")) return 5;
  if (s.includes("tom 2") || s.includes("tom medio")) return 6;
  if (s.includes("tom piso") || s.includes("floor")) return 7;
  if (s.includes("oh l") || s.includes("overhead l")) return 8;
  if (s.includes("oh r") || s.includes("overhead r")) return 9;
  if (s.includes("ride")) return 10;
  if (s.includes("trigger")) return 11;
  return 12;
}

function withinBassOrder(ch: InputChannel): number {
  const s = `${ch.source} ${ch.lineType}`.toLowerCase();
  if (s.includes("di") || ch.lineType === "di") return 0;
  if (s.includes("amp") || s.includes("mic")) return 1;
  return 2;
}

function stageXForChannel(ch: InputChannel, rider: Rider): number {
  // try to find musician/instrument label on stage plot to place L->R
  if (!ch.musicianId) return 9999;
  const mus = rider.lineup.find((m) => m.id === ch.musicianId);
  const name = (mus?.name || "").toLowerCase();
  const role = (mus?.instruments.find((i) => i.id === ch.instrumentId)?.role || "").toLowerCase();
  let bestX = 9999;
  for (const it of rider.stagePlot.items) {
    const lbl = (it.label || "").toLowerCase();
    if (name && lbl && name.includes(lbl)) bestX = Math.min(bestX, it.x);
    if (role && lbl && (lbl.includes(role.slice(0, 3)))) bestX = Math.min(bestX, it.x);
  }
  // also match instrument role keywords against stage item type/label
  for (const it of rider.stagePlot.items) {
    const lbl = `${it.label} ${it.type}`.toLowerCase();
    if (role.includes("guit") && lbl.includes("gtr")) bestX = Math.min(bestX, it.x);
    if (role.includes("bajo") && lbl.includes("bass")) bestX = Math.min(bestX, it.x);
    if (role.includes("voz") && lbl.includes("voc")) bestX = Math.min(bestX, it.x);
    if (role.includes("tecl") && (lbl.includes("key") || lbl.includes("piano"))) bestX = Math.min(bestX, it.x);
  }
  return bestX;
}

function vocalLeadScore(ch: InputChannel, rider: Rider): number {
  const mus = rider.lineup.find((m) => m.id === ch.musicianId);
  const name = `${mus?.name || ""} ${ch.source}`.toLowerCase();
  if (name.includes("lead") || name.includes("principal")) return 0;
  // center-most vocal first (closer to middle of stage width)
  const x = stageXForChannel(ch, rider);
  if (x === 9999) return 5;
  const mid = (rider.stagePlot?.width || 800) / 2;
  return Math.abs(x - mid) / 100;
}

export function sortChannelsForConsole(channels: InputChannel[], rider: Rider): InputChannel[] {
  return [...channels].sort((a, b) => {
    const fa = familyPriority(a);
    const fb = familyPriority(b);
    if (fa !== fb) return fa - fb;
    // within family
    const fam = detectFamily(a);
    if (fam === "drum") {
      const da = withinDrumOrder(a.source); const db = withinDrumOrder(b.source);
      if (da !== db) return da - db;
    }
    if (fam === "bass") {
      const da = withinBassOrder(a); const db = withinBassOrder(b);
      if (da !== db) return da - db;
    }
    if (fam === "guitar") {
      const xa = stageXForChannel(a, rider); const xb = stageXForChannel(b, rider);
      if (xa !== xb) return xa - xb;
    }
    if (fam === "vocal") {
      const va = vocalLeadScore(a, rider); const vb = vocalLeadScore(b, rider);
      if (va !== vb) return va - vb;
    }
    if (a.orderHint !== undefined && b.orderHint !== undefined && a.orderHint !== b.orderHint) return a.orderHint - b.orderHint;
    // stable-ish fallback: existing channel number then source
    if (a.channel !== b.channel) return a.channel - b.channel;
    return a.source.localeCompare(b.source);
  });
}

export function renumberChannels(channels: InputChannel[], rider: Rider): InputChannel[] {
  const sorted = sortChannelsForConsole(channels, rider);
  return sorted.map((ch, i) => ({ ...ch, channel: i + 1 }));
}
