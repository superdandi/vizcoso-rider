import type { InputChannel, Instrument, Musician, VenueTier } from "@/types/rider";
import { normalizeRole, type InstrumentFamily } from "./catalog";
import { uid } from "@/lib/id";

export interface GeneratedChannel {
  source: string;
  mic: string;
  provider: string;
  position: string;
  notes: string;
  phantom: boolean;
  stand: InputChannel["stand"];
  diType: InputChannel["diType"];
  lineType: InputChannel["lineType"];
  channelKind: InputChannel["channelKind"];
  sourceKey: string;
  capture: string;
  orderHint: number;
}

function familyOf(role: string, instrument: string): InstrumentFamily {
  const instRaw = (instrument || "").toLowerCase();
  const inst = instRaw.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const roleRaw = (role || "").toLowerCase();
  const r = normalizeRole(role);

  // Electronic drum kit/module should be treated as teclado/DI (stereo outs), not acoustic drum miking.
  if (r === "bateria" && (inst.includes("electron") || inst.includes("modulo") || inst.includes("module") || roleRaw.includes("electron"))) {
    return "teclado";
  }
  // Acoustic piano can be mic'd
  if ((r === "teclado") && (inst.includes("piano_acust") || (inst.includes("piano") && inst.includes("acust")))) {
    return "guitarra_acustica"; // reuse mic/DI capture shapes
  }

  if (r === "generico") {
    if (inst.includes("acust")) return "guitarra_acustica";
    if (inst.includes("electr")) return "guitarra_electrica";
  }
  // acoustic guitar hinted by role guitarra + instrument acoustic
  if (r === "guitarra_electrica") {
    if (inst.includes("acust") || inst.includes("electroac") || inst.includes("clasica") || inst.includes("nylon")) return "guitarra_acustica";
  }
  // strings family behaves like acoustic capture options (mic/DI)
  if (r === "cuerdas") {
    if (inst.includes("electr") || inst.includes("pickup") || inst.includes("di")) return "cuerdas";
    return "cuerdas";
  }
  return r;
}

function defaultCapture(fam: InstrumentFamily, config: Record<string, any>, role?: string, instrument?: string): string {
  const c = (config.capture as string) || "";
  if (c) return c;
  const inst = (instrument||'').toLowerCase();
  const roleL = (role||'').toLowerCase();
  // electronic drums module
  if ((roleL.includes('bateria') || roleL.includes('drum')) && inst.includes('electron')) {
    return 'teclado_stereo';
  }
  if ((roleL.includes('bateria') || roleL.includes('drum')) && inst.includes('hibrid')) {
    return 'bateria_estandar';
  }
  const src = String(config.source || config.salida || config.connection || '').toLowerCase();
  switch (fam) {
    case "voz": return "voz_mic";
    case "guitarra_electrica":
      if (src.includes("di") && src.includes("amp")) return "amp_and_di";
      if (src.includes("di")) return "di_mono";
      return "amp_mic_mono";
    case "bajo":
      if (src.includes("amp") && src.includes("di")) return "amp_and_di";
      if (src.includes("amp")) return "amp_mic_mono";
      return "di_mono";
    case "guitarra_acustica":
      if (src.includes("mic") && src.includes("di")) return "di_y_mic";
      if (src.includes("mic")) return "mic_condensador";
      if (src.includes("xlr") || src.includes("direct")) return "xrl_directo";
      return "di_activa";
    case "bateria": {
      const lvl = String(config.mikingLevel || "estandar").toLowerCase();
      if (lvl.includes("min")) return "bateria_minimo";
      if (lvl.includes("comp") || lvl.includes("full")) return "bateria_completo";
      return "bateria_estandar";
    }
    case "teclado": {
      const outs = String(config.outputs || "").toLowerCase();
      if (outs.includes("mono") || config.stereo === false) return "teclado_mono";
      if (outs.includes("multi") || Number(config.channelsOut) >= 4) return "teclado_multi";
      return "teclado_stereo";
    }
    case "dj": return "dj_stereo";
    case "percusion": return "perc_mono";
    case "vientos": return "voz_mic";
    case "cuerdas":
      if (inst.includes('pickup') || inst.includes('electr') || inst.includes('di')) return "di_activa";
      return "mic_condensador";
    default: return "generico";
  }
}

function isPassivePickup(config: Record<string, any>): boolean {
  const p = String(config.pickup || "").toLowerCase();
  if (!p) return false; // unknown -> don't force, but safer to recommend active; handled elsewhere
  return p.includes("pasiv") || p.includes("piezo") || p.includes("mic_interno");
}

function isActiveSource(config: Record<string, any>): boolean {
  const p = String(config.pickup || "").toLowerCase();
  return p.includes("activ");
}

function micForAmp(tier: VenueTier): string {
  if (tier === "autogestionado") return "SM57 / dinámico (o eq.)";
  if (tier === "festival") return "SM57 / e906 / R121 (o eq.)";
  return "SM57 / e906 (o eq.)";
}
function diFor(tier: VenueTier, preferActive: boolean): string {
  if (preferActive) {
    if (tier === "autogestionado") return "DI Box Activa (Behringer DI400P o eq.)";
    if (tier === "festival") return "DI Activa (Radial J48 / BSS AR-133 o eq.)";
    return "DI Activa (Radial J48 / BSS AR-133 o eq.)";
  }
  if (tier === "autogestionado") return "DI Box (Behringer DI100/DI400P o eq.)";
  if (tier === "festival") return "DI (Radial JDI/ProDI o eq.)";
  return "DI Box (Radial ProDI / BSS AR-133 o eq.)";
}
function vocalMic(tier: VenueTier): string {
  if (tier === "autogestionado") return "SM58 / dinámico vocal (o eq.)";
  if (tier === "festival") return "Beta 58A / e935 (o eq.)";
  return "SM58 / Beta 58A (o eq.)";
}
function condMic(tier: VenueTier): string {
  if (tier === "autogestionado") return "Condensador (Behringer C-2 / Samson C02 o eq.)";
  if (tier === "festival") return "Condensador (KM184 / SM81 o eq.)";
  return "Condensador (SM81 / AT2020 o eq.)";
}

function ch(base: Partial<GeneratedChannel> & Pick<GeneratedChannel, 'source'|'mic'|'sourceKey'|'capture'>): GeneratedChannel {
  return {
    provider: "venue",
    position: "",
    notes: "",
    phantom: false,
    stand: "a_definir",
    diType: "ninguna",
    lineType: "mic",
    channelKind: "instrument",
    orderHint: 50,
    ...base,
  };
}

function roleLabel(role: string, instrument: string): string {
  const r = (role||'').toLowerCase();
  const inst = (instrument||'').toLowerCase();
  if (r.includes('voz') || r.includes('vocal')) return 'Voz';
  if (r.includes('bajo') || r.includes('bass')) return 'Bajo';
  if (r.includes('bateria') || r.includes('drum')) return 'Batería';
  if (r.includes('guit')) {
    if (inst.includes('acust')) return 'Guitarra acústica';
    if (inst.includes('electroac')) return 'Guitarra electroacústica';
    return 'Guitarra';
  }
  if (r.includes('tecl') || r.includes('piano') || r.includes('key') || r.includes('synth') || r.includes('sinte')) {
    if (r.includes('sinte') || inst.includes('sinte')) return 'Sintetizador';
    if (inst.includes('piano')) return 'Piano';
    return 'Teclado';
  }
  if (r.includes('dj') || r.includes('secuen') || r.includes('laptop')) return 'DJ';
  if (r.includes('perc')) return 'Percusión';
  if (r.includes('saxo')) return 'Saxo';
  if (r.includes('trompeta') || r === 'trumpet') return 'Trompeta';
  if (r.includes('trombon')) return 'Trombón';
  if (r.includes('violin')) return 'Violín';
  if (r.includes('viola')) return 'Viola';
  if (r.includes('cello') || r.includes('violon')) return 'Violonchelo';
  if (r.includes('contrab')) return 'Contrabajo';
  if (r.includes('flauta')) return 'Flauta';
  if (r.includes('clarinete')) return 'Clarinete';
  if (r === 'otro') return instrument || 'Instrumento';
  return role || instrument || 'Instrumento';
}

function srcName(element: string, musicianName: string, fallbackInstrument: string): string {
  const who = (musicianName || '').trim();
  const el = (element || '').trim();
  if (who && el) return `${el} — ${who}`;
  return el || who || fallbackInstrument || 'Canal';
}

export function expandInstrumentToChannels(musician: Musician, instrument: Instrument, tier: VenueTier): GeneratedChannel[] {
  const role = instrument.role || "instrumento";
  const fam = familyOf(role, instrument.instrument);
  const cfg = (instrument.config || {}) as Record<string, any>;
  const capture = defaultCapture(fam, cfg, role, instrument.instrument);
  const who = musician.name ? musician.name : '';
  const instLabel = roleLabel(role, instrument.instrument);
  const labelBase = who ? `${who} - ${role}` : role; // kept for backward compat in notes if needed
  const passive = isPassivePickup(cfg);
  const active = isActiveSource(cfg);

  const out: GeneratedChannel[] = [];

  if (fam === "voz") {
    out.push(ch({
      source: srcName("Voz", who, instLabel), mic: vocalMic(tier), provider: "venue", position: "Centro / boom", notes: cfg.note || "",
      phantom: false, stand: "boom", diType: "ninguna", lineType: "mic", channelKind: "vocal",
      sourceKey: `${instrument.id}:voz`, capture, orderHint: 80,
    }));
    return out;
  }

  if (fam === "guitarra_electrica") {
    const ampMic = micForAmp(tier);
    if (capture === "amp_and_di") {
      out.push(ch({
        source: srcName(`Guitarra DI`, who, instLabel), mic: diFor(tier, !active /* prefer active DI for safety */), provider: "venue", position: "DI (pedalera/preamp)", notes: passive ? "Pickup pasivo: usar DI activa" : "Salida de pedalera/modeler o DI",
        phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:di`, capture, orderHint: 40,
      }));
      out.push(ch({
        source: srcName(`Guitarra Amp`, who, instLabel), mic: ampMic, provider: "venue", position: "Amp guitarra", notes: "",
        phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:amp`, capture, orderHint: 41,
      }));
      return out;
    }
    if (capture === "di_mono") {
      out.push(ch({
        source: srcName(`Guitarra DI (directo)`, who, instLabel), mic: "XLR directo (modeler/pedalera, o eq.)", provider: "banda", position: "Directo", notes: "Señal balanceada; sin caja DI si es salida XLR",
        phantom: false, stand: "ninguno", diType: "xrl_directo", lineType: "line", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:di`, capture, orderHint: 40,
      }));
      return out;
    }
    if (capture === "di_stereo") {
      out.push(ch({ source: srcName(`Guitarra L`, who, instLabel), mic: "XLR directo L (o eq.)", provider: "banda", position: "Directo L", notes: "Estéreo", phantom: false, stand: "ninguno", diType: "xrl_directo", lineType: "line", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:l`, capture, orderHint: 40 }));
      out.push(ch({ source: srcName(`Guitarra R`, who, instLabel), mic: "XLR directo R (o eq.)", provider: "banda", position: "Directo R", notes: "Estéreo", phantom: false, stand: "ninguno", diType: "xrl_directo", lineType: "line", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:r`, capture, orderHint: 40 }));
      return out;
    }
    if (capture === "amp_stereo") {
      out.push(ch({ source: srcName(`Guitarra Amp L`, who, instLabel), mic: ampMic, provider: "venue", position: "Amp L", notes: "Estéreo", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:ampl`, capture, orderHint: 40 }));
      out.push(ch({ source: srcName(`Guitarra Amp R`, who, instLabel), mic: ampMic, provider: "venue", position: "Amp R", notes: "Estéreo", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:ampr`, capture, orderHint: 40 }));
      return out;
    }
    if (capture === "wet_dry" || capture === "wet_dry_wet") {
      out.push(ch({ source: srcName(`Guitarra Dry (Amp)`, who, instLabel), mic: ampMic, provider: "venue", position: "Amp dry", notes: "", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:dry`, capture, orderHint: 40 }));
      out.push(ch({ source: srcName(`Guitarra Wet L`, who, instLabel), mic: "XLR directo / DI (o eq.)", provider: "banda", position: "Wet L", notes: "", phantom: false, stand: "ninguno", diType: "xrl_directo", lineType: "line", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:wetl`, capture, orderHint: 40 }));
      if (capture === "wet_dry_wet") out.push(ch({ source: srcName(`Guitarra Wet R`, who, instLabel), mic: "XLR directo / DI (o eq.)", provider: "banda", position: "Wet R", notes: "", phantom: false, stand: "ninguno", diType: "xrl_directo", lineType: "line", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:wetr`, capture, orderHint: 40 }));
      return out;
    }
    // default amp_mic_mono
    out.push(ch({ source: srcName(`Guitarra Amp`, who, instLabel), mic: ampMic, provider: "venue", position: "Amp guitarra", notes: cfg.note || "", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:gtr:amp`, capture, orderHint: 40 }));
    return out;
  }

  if (fam === "bajo") {
    if (capture === "amp_and_di") {
      out.push(ch({ source: srcName(`Bajo DI`, who, instLabel), mic: diFor(tier, !active), provider: "venue", position: "DI (post/pre)", notes: passive ? "Pickup pasivo: usar DI activa" : "DI activa recomendada", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:bass:di`, capture, orderHint: 30 }));
      out.push(ch({ source: srcName(`Bajo Amp`, who, instLabel), mic: tier === "autogestionado" ? "SM57 / MD421 (o eq.)" : "MD421 / SM57 (o eq.)", provider: "venue", position: "Amp bajo", notes: "", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:bass:amp`, capture, orderHint: 31 }));
      return out;
    }
    if (capture === "amp_mic_mono") {
      out.push(ch({ source: srcName(`Bajo Amp`, who, instLabel), mic: tier === "autogestionado" ? "SM57 / dinámico (o eq.)" : "MD421 / SM57 (o eq.)", provider: "venue", position: "Amp bajo", notes: "", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:bass:amp`, capture, orderHint: 31 }));
      return out;
    }
    if (capture === "di_stereo") {
      out.push(ch({ source: srcName(`Bajo DI L`, who, instLabel), mic: diFor(tier, true), provider: "venue", position: "DI L", notes: "Estéreo", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:bass:l`, capture, orderHint: 30 }));
      out.push(ch({ source: srcName(`Bajo DI R`, who, instLabel), mic: diFor(tier, true), provider: "venue", position: "DI R", notes: "Estéreo", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:bass:r`, capture, orderHint: 30 }));
      return out;
    }
    // di_mono default (safest)
    out.push(ch({ source: srcName(`Bajo DI`, who, instLabel), mic: diFor(tier, true), provider: "venue", position: "Directo / DI", notes: passive ? "Pickup pasivo: DI activa obligatoria" : "DI activa recomendada", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:bass:di`, capture, orderHint: 30 }));
    return out;
  }

  if (fam === "guitarra_acustica") {
    const needsActive = passive || !active; // piezo/passive or unknown -> active DI safer
    if (capture === "di_activa") {
      out.push(ch({ source: srcName(`Guitarra acústica DI`, who, instLabel), mic: diFor(tier, true), provider: "venue", position: "DI activa", notes: needsActive ? "DI activa obligatoria (pickup pasivo/piezo)" : "DI activa", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:ac:di`, capture, orderHint: 40 }));
      return out;
    }
    if (capture === "xrl_directo") {
      out.push(ch({ source: srcName(`Guitarra acústica (XLR directo)`, who, instLabel), mic: "XLR directo (preamp interno, o eq.)", provider: "banda", position: "Salida balanceada instrumento", notes: "Preamp activo propio; no requiere caja DI ni phantom", phantom: false, stand: "ninguno", diType: "xrl_directo", lineType: "line", channelKind: "instrument", sourceKey: `${instrument.id}:ac:xlr`, capture, orderHint: 40 }));
      return out;
    }
    if (capture === "mic_condensador") {
      out.push(ch({ source: srcName(`Guitarra acústica Mic`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Traste 12 / boca", notes: "Mic de condensador (requiere +48V)", phantom: true, stand: "boom", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:ac:mic`, capture, orderHint: 40 }));
      return out;
    }
    // di_y_mic
    out.push(ch({ source: srcName(`Guitarra acústica DI`, who, instLabel), mic: needsActive ? diFor(tier, true) : "DI / XLR directo (o eq.)", provider: "venue", position: "DI / salida instrumento", notes: needsActive ? "DI activa obligatoria (pickup pasivo/piezo)" : "", phantom: needsActive, stand: "ninguno", diType: needsActive ? "activa" : "xrl_directo", lineType: needsActive ? "di" : "line", channelKind: "instrument", sourceKey: `${instrument.id}:ac:di`, capture, orderHint: 40 }));
    out.push(ch({ source: srcName(`Guitarra acústica Mic`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Traste 12 / boca", notes: "Híbrido: mezcla con DI", phantom: true, stand: "boom", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:ac:mic`, capture, orderHint: 41 }));
    return out;
  }

  if (fam === "bateria") {
    const level = capture === "bateria_minimo" ? "minimo" : capture === "bateria_completo" ? "completo" : "estandar";
    const kick = ch({ source: srcName(`Bombo`, who, instLabel), mic: tier === "autogestionado" ? "Dinámico kick (o eq.)" : "Beta 52 / Audix D6 (o eq.)", provider: "venue", position: "Bombo", notes: "", phantom: false, stand: "corto", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:kick`, capture, orderHint: 10 });
    const snare = ch({ source: srcName(`Caja`, who, instLabel), mic: "SM57 (o eq.)", provider: "venue", position: "Caja top", notes: "", phantom: false, stand: "corto", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:snare`, capture, orderHint: 11 });
    const hihat = ch({ source: srcName(`Hi-Hat`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Hi-hat", notes: "", phantom: true, stand: "corto", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:hh`, capture, orderHint: 12 });
    const tom1 = ch({ source: srcName(`Tom 1`, who, instLabel), mic: tier === "autogestionado" ? "Dinámico tom (o eq.)" : "e604 / MD421 (o eq.)", provider: "venue", position: "Tom alto", notes: "", phantom: false, stand: "pinza", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:t1`, capture, orderHint: 13 });
    const tom2 = ch({ source: srcName(`Tom piso`, who, instLabel), mic: tier === "autogestionado" ? "Dinámico tom (o eq.)" : "e604 / MD421 (o eq.)", provider: "venue", position: "Tom piso", notes: "", phantom: false, stand: "pinza", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:t2`, capture, orderHint: 14 });
    const ohl = ch({ source: srcName(`OH L`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Overhead L", notes: "", phantom: true, stand: "boom_alto", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:ohl`, capture, orderHint: 15 });
    const ohr = ch({ source: srcName(`OH R`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Overhead R", notes: "", phantom: true, stand: "boom_alto", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:ohr`, capture, orderHint: 16 });

    if (level === "minimo") {
      out.push(kick, snare, ohl, ohr);
    } else if (level === "completo") {
      const kickIn = ch({ source: srcName(`Bombo (in)`, who, instLabel), mic: "Beta 91A (o eq.)", provider: "venue", position: "Bombo interno", notes: "", phantom: true, stand: "ninguno", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:kickin`, capture, orderHint: 10 });
      const snareBot = ch({ source: srcName(`Caja (abajo)`, who, instLabel), mic: "SM57 (o eq.)", provider: "venue", position: "Caja bottom", notes: "", phantom: false, stand: "corto", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:snarebot`, capture, orderHint: 11 });
      const ride = ch({ source: srcName(`Ride`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Ride", notes: "", phantom: true, stand: "boom_alto", lineType: "mic", diType: "ninguna", channelKind: "drum", sourceKey: `${instrument.id}:dr:ride`, capture, orderHint: 17 });
      out.push(kick, kickIn, snare, snareBot, hihat, tom1, tom2, ohl, ohr, ride);
    } else {
      out.push(kick, snare, hihat, tom1, tom2, ohl, ohr);
    }
    // triggers
    const trig = String(cfg.triggers || "none").toLowerCase();
    if (trig === "mono") out.push(ch({ source: srcName(`Trigger`, who, instLabel), mic: diFor(tier, true), provider: "venue", position: "Módulo trigger", notes: "Trigger/pad mono", phantom: true, stand: "ninguno", lineType: "di", diType: "activa", channelKind: "drum", sourceKey: `${instrument.id}:dr:trig`, capture, orderHint: 18 }));
    if (trig === "stereo") {
      out.push(ch({ source: srcName(`Trigger L`, who, instLabel), mic: diFor(tier, true), provider: "venue", position: "Módulo trigger L", notes: "Trigger/pad estéreo", phantom: true, stand: "ninguno", lineType: "di", diType: "activa", channelKind: "drum", sourceKey: `${instrument.id}:dr:trigl`, capture, orderHint: 18 }));
      out.push(ch({ source: srcName(`Trigger R`, who, instLabel), mic: diFor(tier, true), provider: "venue", position: "Módulo trigger R", notes: "Trigger/pad estéreo", phantom: true, stand: "ninguno", lineType: "di", diType: "activa", channelKind: "drum", sourceKey: `${instrument.id}:dr:trigr`, capture, orderHint: 18 }));
    }
    return out;
  }

  if (fam === "teclado") {
    if (capture === "teclado_mono") {
      out.push(ch({ source: srcName(instLabel, who, instLabel), mic: diFor(tier, true), provider: "banda", position: "Directo mono", notes: cfg.note || "", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:keys:m`, capture, orderHint: 50 }));
      return out;
    }
    if (capture === "teclado_multi") {
      for (let n = 1; n <= 4; n++) out.push(ch({ source: srcName(`${instLabel} ${n}`, who, instLabel), mic: diFor(tier, true), provider: "banda", position: `Salida ${n}`, notes: "Multi-salida", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:keys:${n}`, capture, orderHint: 50 }));
      return out;
    }
    out.push(ch({ source: srcName(`${instLabel} L`, who, instLabel), mic: diFor(tier, true), provider: "banda", position: "Directo L", notes: cfg.note || "Estéreo", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:keys:l`, capture, orderHint: 50 }));
    out.push(ch({ source: srcName(`${instLabel} R`, who, instLabel), mic: diFor(tier, true), provider: "banda", position: "Directo R", notes: "Estéreo", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:keys:r`, capture, orderHint: 50 }));
    return out;
  }

  if (fam === "dj") {
    if (capture === "dj_mono") {
      out.push(ch({ source: srcName(`DJ (mono)`, who, instLabel), mic: diFor(tier, true), provider: "banda", position: "Salida mono", notes: "DJ/secuencia", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "dj", sourceKey: `${instrument.id}:dj:m`, capture, orderHint: 70 }));
    } else {
      out.push(ch({ source: srcName(`DJ L`, who, instLabel), mic: diFor(tier, true), provider: "banda", position: "Salida L", notes: "DJ/secuencia estéreo", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "dj", sourceKey: `${instrument.id}:dj:l`, capture, orderHint: 70 }));
      out.push(ch({ source: srcName(`DJ R`, who, instLabel), mic: diFor(tier, true), provider: "banda", position: "Salida R", notes: "DJ/secuencia estéreo", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "dj", sourceKey: `${instrument.id}:dj:r`, capture, orderHint: 70 }));
    }
    return out;
  }

  if (fam === "percusion") {
    if (capture === "perc_stereo") {
      out.push(ch({ source: srcName(`${instLabel} L`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Percusión L", notes: "", phantom: true, stand: "boom", lineType: "mic", diType: "ninguna", channelKind: "perc", sourceKey: `${instrument.id}:perc:l`, capture, orderHint: 20 }));
      out.push(ch({ source: srcName(`${instLabel} R`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Percusión R", notes: "", phantom: true, stand: "boom", lineType: "mic", diType: "ninguna", channelKind: "perc", sourceKey: `${instrument.id}:perc:r`, capture, orderHint: 20 }));
    } else {
      out.push(ch({ source: srcName(instLabel, who, instLabel), mic: "SM57 (o eq.)", provider: "venue", position: "Percusión", notes: "", phantom: false, stand: "boom", lineType: "mic", diType: "ninguna", channelKind: "perc", sourceKey: `${instrument.id}:perc:m`, capture, orderHint: 20 }));
    }
    return out;
  }

  if (fam === "vientos") {
    out.push(ch({ source: srcName(instLabel, who, instLabel), mic: tier === "autogestionado" ? "SM57 / clip dinámico (o eq.)" : "SM57 / Beta 98 / clip (o eq.)", provider: "venue", position: "Campana / atril", notes: cfg.note || "", phantom: false, stand: "boom", lineType: "mic", diType: "ninguna", channelKind: "instrument", sourceKey: `${instrument.id}:wind:m`, capture, orderHint: 60 }));
    return out;
  }

  if (fam === "cuerdas") {
    const needsActive = passive || !active;
    if (capture === "di_activa") {
      out.push(ch({ source: srcName(`${instLabel} DI`, who, instLabel), mic: diFor(tier, true), provider: "venue", position: "DI activa", notes: needsActive ? "DI activa obligatoria (pickup pasivo/piezo)" : "DI activa", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: `${instrument.id}:str:di`, capture, orderHint: 60 }));
      return out;
    }
    if (capture === "xrl_directo") {
      out.push(ch({ source: srcName(`${instLabel} (XLR directo)`, who, instLabel), mic: "XLR directo (preamp interno, o eq.)", provider: "banda", position: "Salida balanceada", notes: "Preamp activo propio; no requiere caja DI ni phantom", phantom: false, stand: "ninguno", diType: "xrl_directo", lineType: "line", channelKind: "instrument", sourceKey: `${instrument.id}:str:xlr`, capture, orderHint: 60 }));
      return out;
    }
    if (capture === "di_y_mic") {
      out.push(ch({ source: srcName(`${instLabel} DI`, who, instLabel), mic: needsActive ? diFor(tier, true) : "DI / XLR directo (o eq.)", provider: "venue", position: "DI / salida instrumento", notes: needsActive ? "DI activa obligatoria (pickup pasivo/piezo)" : "", phantom: needsActive, stand: "ninguno", diType: needsActive ? "activa" : "xrl_directo", lineType: needsActive ? "di" : "line", channelKind: "instrument", sourceKey: `${instrument.id}:str:di`, capture, orderHint: 60 }));
      out.push(ch({ source: srcName(`${instLabel} Mic`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Mic instrumento", notes: "Híbrido: mezcla con DI", phantom: true, stand: "boom", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:str:mic`, capture, orderHint: 61 }));
      return out;
    }
    // mic_condensador default
    out.push(ch({ source: srcName(`${instLabel} Mic`, who, instLabel), mic: condMic(tier), provider: "venue", position: "Mic instrumento", notes: "Mic de condensador (requiere +48V)", phantom: true, stand: "boom", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: `${instrument.id}:str:mic`, capture, orderHint: 60 }));
    return out;
  }

  // generico
  out.push(ch({ source: srcName(instLabel, who, "Fuente"), mic: cfg.micModel || "", provider: "venue", position: "", notes: cfg.note || "", phantom: false, stand: "a_definir", lineType: "mic", diType: "ninguna", channelKind: "other", sourceKey: `${instrument.id}:gen`, capture: "generico", orderHint: 90 }));
  return out;
}
