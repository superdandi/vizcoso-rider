import type { VenueTier, CaptureId } from "@/types/rider";

export type InstrumentFamily = "voz" | "guitarra_electrica" | "bajo" | "guitarra_acustica" | "bateria" | "teclado" | "dj" | "percusion" | "vientos" | "cuerdas" | "generico";

export interface CaptureOption {
  id: CaptureId;
  label: string;
  channels: number;
  description: string;
}

export const CAPTURE_OPTIONS: Record<InstrumentFamily, CaptureOption[]> = {
  voz: [
    { id: "voz_mic", label: "Micrófono vocal", channels: 1, description: "1 mic vocal (boom)" },
  ],
  guitarra_electrica: [
    { id: "amp_mic_mono", label: "Amp (mic mono)", channels: 1, description: "Micrófono al amplificador" },
    { id: "amp_mic_dual", label: "Amp (2 mics)", channels: 2, description: "2 mics al amplificador (blend)" },
    { id: "amp_and_di", label: "Amp + DI (híbrido)", channels: 2, description: "DI de pedalera/preamp + mic de amp" },
    { id: "di_mono", label: "DI mono (modeler/pedalera)", channels: 1, description: "XLR directo / DI desde modeler" },
    { id: "di_stereo", label: "DI estéreo", channels: 2, description: "Salida estéreo L/R" },
    { id: "amp_stereo", label: "Amp estéreo (2 mics)", channels: 2, description: "2 amplificadores en estéreo" },
    { id: "wet_dry", label: "Wet/Dry", channels: 2, description: "1 amp dry + 1 señal wet (line/DI)" },
    { id: "wet_dry_wet", label: "Wet/Dry/Wet", channels: 3, description: "Dry + wet L/R" },
  ],
  bajo: [
    { id: "di_mono", label: "DI mono (recomendado)", channels: 1, description: "DI directa (segura)" },
    { id: "amp_and_di", label: "Amp + DI (híbrido)", channels: 2, description: "DI + mic al amplificador" },
    { id: "amp_mic_mono", label: "Amp (mic mono)", channels: 1, description: "Mic al amplificador" },
    { id: "di_stereo", label: "DI estéreo", channels: 2, description: "Salida estéreo L/R" },
  ],
  guitarra_acustica: [
    { id: "di_activa", label: "DI activa (piezo/pickup)", channels: 1, description: "DI activa (obligatoria si pickup pasivo)" },
    { id: "xrl_directo", label: "XLR directo (preamp propio)", channels: 1, description: "Salida balanceada del instrumento (sin DI)" },
    { id: "mic_condensador", label: "Micrófono condensador", channels: 1, description: "Mic al traste 12 / cuerpo" },
    { id: "di_y_mic", label: "Híbrido DI + mic", channels: 2, description: "DI/línea + mic condensador (recomendado en vivo)" },
  ],
  bateria: [
    { id: "bateria_minimo", label: "Miking mínimo (3-4 ch)", channels: 4, description: "Kick + Snare + OH L/R (autogestión/club chico)" },
    { id: "bateria_estandar", label: "Miking estándar (5-7 ch)", channels: 7, description: "Kick, Snare, HH, Toms, OH L/R" },
    { id: "bateria_completo", label: "Miking completo (8-12 ch)", channels: 10, description: "Kick in/out, Snare top/bot, Toms, HH, OH, Ride" },
  ],
  teclado: [
    { id: "teclado_stereo", label: "Estéreo L/R", channels: 2, description: "2 DI (L/R)" },
    { id: "teclado_mono", label: "Mono", channels: 1, description: "1 DI mono" },
    { id: "teclado_multi", label: "Multi-salida (4 ch)", channels: 4, description: "4 salidas / stems" },
  ],
  dj: [
    { id: "dj_stereo", label: "Estéreo L/R", channels: 2, description: "Salida principal L/R (DI)" },
    { id: "dj_mono", label: "Mono", channels: 1, description: "Salida mono" },
  ],
  percusion: [
    { id: "perc_mono", label: "Mono (1 mic)", channels: 1, description: "Un micrófono" },
    { id: "perc_stereo", label: "Estéreo (2 mics)", channels: 2, description: "Par L/R" },
  ],
  vientos: [
    { id: "voz_mic", label: "Mic de instrumento", channels: 1, description: "Mic dinámico/condensador en atril/clip" },
  ],
  cuerdas: [
    { id: "mic_condensador", label: "Micrófono condensador", channels: 1, description: "Mic de instrumento (arco/cuerda)" },
    { id: "di_activa", label: "DI activa (pickup)", channels: 1, description: "Pickup piezo/pasivo -> DI activa" },
    { id: "di_y_mic", label: "Híbrido DI + mic", channels: 2, description: "DI + mic (recomendado)" },
  ],
  generico: [
    { id: "generico", label: "Genérico (1 canal)", channels: 1, description: "Canal genérico" },
  ],
};

export function normalizeRole(roleRaw: string): InstrumentFamily {
  const r = (roleRaw || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (r.includes("voz") || r.includes("vocal") || r.includes("cant") || r.includes("voice") || r.includes("coros")) return "voz";
  if (r.includes("bateria") || r.includes("drum") || r.includes("baterista")) return "bateria";
  if (r.includes("bajo") || r.includes("bass") || r.includes("contrabajo")) return "bajo";
  // cuerdas acústicas/eléctricas tratadas como acústica (mic/DI) salvo cues de eléctrica
  if (r.includes("violin") || r.includes("viola") || r.includes("cello") || r.includes("violon")) return "cuerdas";
  if (r.includes("acust") || r.includes("electroac") || r.includes("clasica") || r.includes("nylon")) return "guitarra_acustica";
  if (r.includes("guit")) return "guitarra_electrica";
  if (r.includes("tecl") || r.includes("key") || r.includes("piano") || r.includes("synth") || r.includes("sinte") || r.includes("organ") || r.includes("rhodes") || r.includes("wurli")) return "teclado";
  if (r.includes("dj") || r.includes("secuen") || r.includes("laptop") || r.includes("track") || r.includes("sampler")) return "dj";
  if (r.includes("perc") || r.includes("timbal") || r.includes("conga") || r.includes("bongo") || r.includes("cajon")) return "percusion";
  if (r.includes("saxo") || r.includes("tromp") || r.includes("tromb") || r.includes("brass") || r.includes("viento") || r.includes("horn") || r.includes("flauta") || r.includes("clarinete") || r.includes("corno")) return "vientos";
  return "generico";
}

export interface GearSuggestion {
  label: string;
  note?: string;
}

export const MIC_SUGGESTIONS: Record<InstrumentFamily, Record<VenueTier, string[]>> = {
  voz: {
    autogestionado: ["Shure SM58", "Behringer XM8500", "Samson Q7 (o equivalente)"],
    club: ["Shure SM58", "Shure Beta 58A", "Sennheiser e835/e935 (o equivalente)"],
    festival: ["Shure Beta 58A", "Sennheiser e935", "Shure KSM9 (condensador, o equivalente)"],
  },
  guitarra_electrica: {
    autogestionado: ["Shure SM57", "t.bone MB75", "Behringer XM8500 (o equivalente)"],
    club: ["Shure SM57", "Sennheiser e906 (o equivalente)"],
    festival: ["Shure SM57", "Sennheiser e906", "Royer R-121 (o equivalente)"],
  },
  bajo: {
    autogestionado: ["Behringer DI400P (activa)", "Samson MDA1 (o equivalente)"],
    club: ["Radial ProDI/Pro48", "BSS AR-133 (o equivalente)"],
    festival: ["Radial J48/JDI", "BSS AR-133", "Avalon U5 (o equivalente)"],
  },
  guitarra_acustica: {
    autogestionado: ["Behringer DI400P (activa)", "Behringer C-2 (mic, o equivalente)"],
    club: ["BSS AR-133 / Radial J48", "AT2020 / SM81 (mic, o equivalente)"],
    festival: ["Radial J48", "Neumann KM184 / Shure SM81 (mic, o equivalente)"],
  },
  bateria: {
    autogestionado: ["Kit dinámicos básicos (kick/snare/toms)", "Behringer C-2 / Samson C02 (OH, o equivalente)"],
    club: ["AKG D112/Beta52 (kick)", "SM57 (snare)", "Sennheiser e604 (toms)", "SM81/C1000s (OH) (o eq.)"],
    festival: ["Beta52+Beta91 (kick)", "SM57 (snare)", "MD421/e604 (toms)", "KM184/SM81 (OH) (o eq.)"],
  },
  teclado: {
    autogestionado: ["Behringer DI400P x2", "DI box estéreo básica (o equivalente)"],
    club: ["Radial ProD2 / BSS AR-133 x2 (o equivalente)"],
    festival: ["Radial JDI Duplex / J48 x2 (o equivalente)"],
  },
  dj: {
    autogestionado: ["DI estéreo básica / salida controladora (o equivalente)"],
    club: ["Radial ProD2 / DI estéreo (o equivalente)"],
    festival: ["Radial JDI / DI estéreo aislada (o equivalente)"],
  },
  percusion: {
    autogestionado: ["SM57 / Behringer XM8500 (o equivalente)"],
    club: ["SM57 / Beta 98 (o equivalente)"],
    festival: ["SM57 / Beta 98 / DPA 4099 (o equivalente)"],
  },
  vientos: {
    autogestionado: ["SM57 / clip dinámico básico (o equivalente)"],
    club: ["SM57 / Beta 98H/C / Sennheiser e908 (o equivalente)"],
    festival: ["DPA 4099 / Beta 98 / MD421 (o equivalente)"],
  },
  cuerdas: {
    autogestionado: ["Condensador (Behringer C-2 / Samson C02 o eq.)", "DI activa si pickup (o eq.)"],
    club: ["Condensador (SM81 / AT2020 o eq.)", "DPA 4099 / clip mic (o eq.)"],
    festival: ["DPA 4099 / KM184 (o eq.)"],
  },
  generico: {
    autogestionado: ["Mic/DI estándar (o equivalente)"],
    club: ["Mic/DI estándar (o equivalente)"],
    festival: ["Mic/DI estándar (o equivalente)"],
  },
};

export const AMP_SUGGESTIONS: Record<"guitarra" | "bajo" | "teclado_acustica", Record<VenueTier, string[]>> = {
  guitarra: {
    autogestionado: ["Fender Champion/Frontman 20-40", "Marshall MG15-30", "Peavey Bandit", "Vox Pathfinder (o equivalente)"],
    club: ["Fender Hot Rod Deluxe/Blues Jr", "Vox AC15", "Roland JC-40 (o equivalente)"],
    festival: ["Fender Twin/DeVille", "Vox AC30", "Marshall JCM/DSL", "Mesa Boogie (o equivalente)"],
  },
  bajo: {
    autogestionado: ["Fender Rumble 25-40", "Hartke HD25-50", "Ampeg RB-110 (o equivalente)"],
    club: ["Fender Rumble 100-200", "Hartke HD150", "Ampeg Rocket Bass (o equivalente)"],
    festival: ["Ampeg SVT/PF", "Gallien-Krueger", "Markbass / Aguilar (o equivalente)"],
  },
  teclado_acustica: {
    autogestionado: ["Behringer Ultratone K450FX", "Amp teclado pequeño (o equivalente)"],
    club: ["Roland KC-200/400", "Fishman Loudbox Mini (o equivalente)"],
    festival: ["Roland KC-550", "Fishman Loudbox Artist (o equivalente)"],
  },
};


// ---------------- Instrument catalog (UI selection) ----------------
export interface InstrumentTypeDef {
  value: string;
  label: string;
  defaultCapture: CaptureId;
  defaultConfig?: Record<string, any>;
}

export interface InstrumentDef {
  role: string; // stored in Instrument.role (compatible with engine)
  label: string;
  family: InstrumentFamily;
  types: InstrumentTypeDef[];
}

export const INSTRUMENT_CATALOG: InstrumentDef[] = [
  { role: "voz", label: "Voz", family: "voz", types: [
    { value: "principal", label: "Principal", defaultCapture: "voz_mic" },
    { value: "coros", label: "Coros", defaultCapture: "voz_mic" },
  ]},
  { role: "guitarra", label: "Guitarra", family: "guitarra_electrica", types: [
    { value: "electrica", label: "Eléctrica", defaultCapture: "amp_mic_mono", defaultConfig: { pickup: "pasivo" } },
    { value: "electroacustica", label: "Electroacústica", defaultCapture: "di_y_mic" },
    { value: "acustica", label: "Acústica", defaultCapture: "mic_condensador" },
    { value: "clasica", label: "Clásica (nylon)", defaultCapture: "mic_condensador" },
  ]},
  { role: "bajo", label: "Bajo", family: "bajo", types: [
    { value: "electrico", label: "Eléctrico", defaultCapture: "di_mono", defaultConfig: { pickup: "pasivo" } },
    { value: "acustico", label: "Acústico", defaultCapture: "di_activa" },
    { value: "synth_bass", label: "Synth bass / teclado bajo", defaultCapture: "di_mono" },
  ]},
  { role: "bateria", label: "Batería", family: "bateria", types: [
    { value: "acustica", label: "Acústica", defaultCapture: "bateria_estandar", defaultConfig: { mikingLevel: "estandar" } },
    { value: "hibrida", label: "Híbrida (acústica + triggers)", defaultCapture: "bateria_estandar", defaultConfig: { mikingLevel: "estandar", triggers: "mono" } },
    { value: "electronica", label: "Electrónica (módulo)", defaultCapture: "teclado_stereo" },
  ]},
  { role: "teclado", label: "Teclado / Piano", family: "teclado", types: [
    { value: "teclado", label: "Teclado / workstation", defaultCapture: "teclado_stereo" },
    { value: "piano_electrico", label: "Piano eléctrico / stage piano", defaultCapture: "teclado_stereo" },
    { value: "piano_acustico", label: "Piano acústico (mic)", defaultCapture: "mic_condensador" },
    { value: "organ", label: "Órgano", defaultCapture: "teclado_stereo" },
  ]},
  { role: "sintetizador", label: "Sintetizador", family: "teclado", types: [
    { value: "sintetizador", label: "Sintetizador", defaultCapture: "teclado_stereo" },
    { value: "sintetizador_mono", label: "Sintetizador mono", defaultCapture: "teclado_mono" },
    { value: "modular", label: "Modular / drum machine", defaultCapture: "teclado_mono" },
  ]},
  { role: "trompeta", label: "Trompeta", family: "vientos", types: [
    { value: "standard", label: "Estándar", defaultCapture: "voz_mic" },
  ]},
  { role: "saxofon", label: "Saxofón", family: "vientos", types: [
    { value: "alto", label: "Alto", defaultCapture: "voz_mic" },
    { value: "tenor", label: "Tenor", defaultCapture: "voz_mic" },
    { value: "baritono", label: "Barítono", defaultCapture: "voz_mic" },
    { value: "soprano", label: "Soprano", defaultCapture: "voz_mic" },
  ]},
  { role: "trombon", label: "Trombón", family: "vientos", types: [
    { value: "standard", label: "Estándar", defaultCapture: "voz_mic" },
  ]},
  { role: "flauta", label: "Flauta", family: "vientos", types: [
    { value: "traversa", label: "Traversa", defaultCapture: "voz_mic" },
    { value: "dulce", label: "Dulce / otro", defaultCapture: "voz_mic" },
  ]},
  { role: "clarinete", label: "Clarinete", family: "vientos", types: [
    { value: "standard", label: "Estándar", defaultCapture: "voz_mic" },
  ]},
  { role: "violin", label: "Violín", family: "cuerdas", types: [
    { value: "acustico", label: "Acústico (mic)", defaultCapture: "mic_condensador" },
    { value: "electrico", label: "Eléctrico / pickup (DI)", defaultCapture: "di_activa" },
  ]},
  { role: "viola", label: "Viola", family: "cuerdas", types: [
    { value: "acustico", label: "Acústico (mic)", defaultCapture: "mic_condensador" },
    { value: "electrico", label: "Eléctrico / pickup (DI)", defaultCapture: "di_activa" },
  ]},
  { role: "violonchelo", label: "Violonchelo", family: "cuerdas", types: [
    { value: "acustico", label: "Acústico (mic)", defaultCapture: "mic_condensador" },
    { value: "electrico", label: "Eléctrico / pickup (DI)", defaultCapture: "di_activa" },
  ]},
  { role: "contrabajo", label: "Contrabajo", family: "cuerdas", types: [
    { value: "acustico", label: "Acústico (mic)", defaultCapture: "mic_condensador" },
    { value: "pickup", label: "Con pickup (DI)", defaultCapture: "di_activa" },
  ]},
  { role: "percusion", label: "Percusión", family: "percusion", types: [
    { value: "congas", label: "Congas", defaultCapture: "perc_stereo" },
    { value: "cajon", label: "Cajón", defaultCapture: "perc_mono" },
    { value: "timbales", label: "Timbales", defaultCapture: "perc_stereo" },
    { value: "bongos", label: "Bongó", defaultCapture: "perc_mono" },
    { value: "accesorios", label: "Accesorios / set menor", defaultCapture: "perc_mono" },
  ]},
  { role: "dj", label: "DJ / Secuencias", family: "dj", types: [
    { value: "controladora", label: "Controladora / DJ", defaultCapture: "dj_stereo" },
    { value: "laptop", label: "Laptop / secuencia", defaultCapture: "dj_stereo" },
    { value: "sampler", label: "Sampler / drum machine", defaultCapture: "dj_mono" },
  ]},
  { role: "otro", label: "Otro (personalizado)", family: "generico", types: [
    { value: "custom", label: "Personalizado", defaultCapture: "generico" },
  ]},
];

export function getInstrumentDef(role: string): InstrumentDef | undefined {
  const r = (role || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return INSTRUMENT_CATALOG.find((d) => d.role === r)
    || INSTRUMENT_CATALOG.find((d) => r.includes(d.role))
    || (r.includes("saxo") ? INSTRUMENT_CATALOG.find((d)=>d.role==="saxofon") : undefined)
    || (r.includes("guit") ? INSTRUMENT_CATALOG.find((d)=>d.role==="guitarra") : undefined)
    || (r.includes("sinte") ? INSTRUMENT_CATALOG.find((d)=>d.role==="sintetizador") : undefined)
    || (r.includes("bater") ? INSTRUMENT_CATALOG.find((d)=>d.role==="bateria") : undefined)
    || (r.includes("tecl") || r.includes("piano") || r.includes("key") ? INSTRUMENT_CATALOG.find((d)=>d.role==="teclado") : undefined)
    || (r.includes("perc") ? INSTRUMENT_CATALOG.find((d)=>d.role==="percusion") : undefined)
    || (r.includes("voz") || r.includes("vocal") || r.includes("coro") ? INSTRUMENT_CATALOG.find((d)=>d.role==="voz") : undefined);
}

export function getTypesForRole(role: string): InstrumentTypeDef[] {
  return getInstrumentDef(role)?.types || [{ value: "standard", label: "Estándar", defaultCapture: "generico" }];
}

export function getDefaultInstrument(): { role: string; instrument: string; config: Record<string, any> } {
  const def = INSTRUMENT_CATALOG.find((d) => d.role === "guitarra")!;
  const t = def.types.find((x) => x.value === "electrica") || def.types[0];
  return { role: def.role, instrument: t.value, config: { capture: t.defaultCapture, ...(t.defaultConfig || {}) } };
}

export function resolveInstrumentSelection(role: string, instrument: string): { role: string; instrument: string; def?: InstrumentDef; typeDef?: InstrumentTypeDef; isCustom: boolean } {
  const def = getInstrumentDef(role);
  if (!def) {
    // legacy/custom role
    return { role: role || "otro", instrument: instrument || "custom", def: undefined, typeDef: undefined, isCustom: true };
  }
  const normInst = (instrument || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  let typeDef = def.types.find((t) => t.value.toLowerCase() === normInst);
  if (!typeDef) {
    // try fuzzy/legacy mappings
    if (def.role === "guitarra") {
      if (normInst.includes("electroac") || normInst.includes("electro ac")) typeDef = def.types.find((t)=>t.value==="electroacustica");
      else if (normInst.includes("acust")) typeDef = def.types.find((t)=>t.value==="acustica");
      else if (normInst.includes("clas")) typeDef = def.types.find((t)=>t.value==="clasica");
      else typeDef = def.types.find((t)=>t.value==="electrica");
    } else if (def.role === "bajo") {
      if (normInst.includes("acust") || normInst.includes("upright") || normInst.includes("contrab")) typeDef = def.types.find((t)=>t.value==="acustico");
      else typeDef = def.types.find((t)=>t.value==="electrico");
    } else if (def.role === "voz") {
      typeDef = normInst.includes("coro") ? def.types.find((t)=>t.value==="coros") : def.types.find((t)=>t.value==="principal");
    } else if (def.role === "bateria") {
      if (normInst.includes("electron")) typeDef = def.types.find((t)=>t.value==="electronica");
      else if (normInst.includes("hibr")) typeDef = def.types.find((t)=>t.value==="hibrida");
      else typeDef = def.types.find((t)=>t.value==="acustica");
    } else if (def.role === "teclado" || def.role === "sintetizador") {
      if (normInst.includes("piano") && normInst.includes("acust")) typeDef = def.types.find((t)=>t.value==="piano_acustico");
      else if (normInst.includes("organ")) typeDef = def.types.find((t)=>t.value==="organ");
      else typeDef = def.types[0];
    } else {
      typeDef = def.types[0];
    }
  }
  return { role: def.role, instrument: typeDef?.value || instrument || def.types[0].value, def, typeDef, isCustom: false };
}
