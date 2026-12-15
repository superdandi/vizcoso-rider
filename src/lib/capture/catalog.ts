import type { VenueTier, CaptureId } from "@/types/rider";

export type InstrumentFamily = "voz" | "guitarra_electrica" | "bajo" | "guitarra_acustica" | "bateria" | "teclado" | "dj" | "percusion" | "vientos" | "generico";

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
  generico: [
    { id: "generico", label: "Genérico (1 canal)", channels: 1, description: "Canal genérico" },
  ],
};

export function normalizeRole(roleRaw: string): InstrumentFamily {
  const r = (roleRaw || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (r.includes("voz") || r.includes("vocal") || r.includes("cant") || r.includes("voice") || r.includes("coros")) return "voz";
  if (r.includes("bateria") || r.includes("drum") || r.includes("baterista")) return "bateria";
  if (r.includes("bajo") || r.includes("bass")) return "bajo";
  if (r.includes("acust") || r.includes("electroac")) return "guitarra_acustica";
  if (r.includes("guit")) return "guitarra_electrica";
  if (r.includes("tecl") || r.includes("key") || r.includes("piano") || r.includes("synth") || r.includes("organ")) return "teclado";
  if (r.includes("dj") || r.includes("secuen") || r.includes("laptop") || r.includes("track")) return "dj";
  if (r.includes("perc") || r.includes("timbal") || r.includes("conga") || r.includes("bongo") || r.includes("cajon")) return "percusion";
  if (r.includes("saxo") || r.includes("tromp") || r.includes("tromb") || r.includes("brass") || r.includes("viento") || r.includes("horn") || r.includes("flauta")) return "vientos";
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
