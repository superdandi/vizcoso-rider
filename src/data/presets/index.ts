import type { Rider } from "@/types/rider";
import cuartetoJazz from "../../../examples/rider.json";
import bandaRock from "../../../examples/estilo_bar.json";

export interface Preset {
  id: string;
  name: string;
  description: string;
  rider: Rider;
}

const jazz = cuartetoJazz as unknown as Rider;
const rock = bandaRock as unknown as Rider;

function clone<T>(r: T): T { return JSON.parse(JSON.stringify(r)); }

function baseArtist() { return { name: "", contact: "", date: "", version: "1", description: "" }; }

const trioJazz: Rider = {
  artist: baseArtist(),
  lineup: [
    { id: "m_tj_1", name: "Guitarra", instruments: [{ id: "i_tj_1", role: "guitarra", instrument: "electrica", config: { strings: 6, pickup: "pasivo", amps: 1, capture: "amp_mic_mono" } }] },
    { id: "m_tj_2", name: "Contrabajo / Bajo", instruments: [{ id: "i_tj_2", role: "bajo", instrument: "acustico", config: { strings: 4, source: "di_only", capture: "di_mono" } }] },
    { id: "m_tj_3", name: "Batería", instruments: [{ id: "i_tj_3", role: "bateria", instrument: "jazz", config: { shells: 4, mikingLevel: "minimo", hihat: true, crash: true, ride: true, capture: "bateria_minimo" } }] },
  ],
  stagePlot: {
    preset: "club", width: 800, height: 500,
    items: [
      { id: "s_tj_1", type: "guitar-electric", x: 220, y: 280, rotation: 0, label: "GTR", scaleX: 1, scaleY: 1 },
      { id: "s_tj_2", type: "bass-electric", x: 420, y: 290, rotation: 0, label: "BASS", scaleX: 1, scaleY: 1 },
      { id: "s_tj_3", type: "drum-kit-full", x: 580, y: 150, rotation: 0, label: "DRUMS", scaleX: 1, scaleY: 1 },
      { id: "s_tj_4", type: "amp-guitar", x: 160, y: 200, rotation: 0, label: "AMP", scaleX: 1, scaleY: 1 },
      { id: "s_tj_5", type: "monitor-wedge", x: 320, y: 380, rotation: 0, label: "MON1", scaleX: 1, scaleY: 1 },
      { id: "s_tj_6", type: "monitor-wedge", x: 520, y: 380, rotation: 0, label: "MON2", scaleX: 1, scaleY: 1 },
    ],
  },
  inputList: [
    { id: "in_tj_1", channel: 1, source: "Guitarra", mic: "SM57 / e906", provider: "venue", position: "Amp", notes: "", musicianId: "m_tj_1", instrumentId: "i_tj_1" },
    { id: "in_tj_2", channel: 2, source: "Bajo DI", mic: "DI Box", provider: "venue", position: "Directo", notes: "", musicianId: "m_tj_2", instrumentId: "i_tj_2" },
    { id: "in_tj_3", channel: 3, source: "Kick", mic: "Beta 52 / D112", provider: "venue", position: "Kick", notes: "", musicianId: "m_tj_3", instrumentId: "i_tj_3" },
    { id: "in_tj_4", channel: 4, source: "Snare", mic: "SM57", provider: "venue", position: "Snare top", notes: "", musicianId: "m_tj_3", instrumentId: "i_tj_3" },
    { id: "in_tj_5", channel: 5, source: "OH L", mic: "Condenser", provider: "venue", position: "Overhead", notes: "", musicianId: "m_tj_3", instrumentId: "i_tj_3" },
    { id: "in_tj_6", channel: 6, source: "OH R", mic: "Condenser", provider: "venue", position: "Overhead", notes: "", musicianId: "m_tj_3", instrumentId: "i_tj_3" },
  ],
  monitors: [
    { id: "mon_tj_1", name: "Monitor Guitarra", type: "wedge", channels: [], notes: "Guitarra + bajo" },
    { id: "mon_tj_2", name: "Monitor Bajo", type: "wedge", channels: [], notes: "Bajo + guitarra" },
    { id: "mon_tj_3", name: "Monitor Batería", type: "wedge", channels: [], notes: "Mezcla general" },
  ],
  backline: {
    bandItems: [{ id: "bl_tj_1", text: "Guitarra y pedales", category: "instrumentos" }, { id: "bl_tj_2", text: "Batería (platillos propios opcional)", category: "drums" }],
    venueItems: [{ id: "bl_tj_3", text: "Amp de guitarra", category: "amps" }, { id: "bl_tj_4", text: "Amp/DI de bajo", category: "amps" }, { id: "bl_tj_5", text: "Kit de batería completo", category: "drums" }, { id: "bl_tj_6", text: "3 monitores wedge", category: "general" }],
  },
};

const cuartetoRock: Rider = {
  artist: baseArtist(),
  lineup: [
    { id: "m_cr_1", name: "Voz", instruments: [{ id: "i_cr_1", role: "voz", instrument: "solo", config: { mic: "sm58", capture: "voz_mic" } }] },
    { id: "m_cr_2", name: "Guitarra", instruments: [{ id: "i_cr_2", role: "guitarra", instrument: "electrica", config: { strings: 6, pickup: "pasivo", amps: 1, capture: "amp_mic_mono" } }] },
    { id: "m_cr_3", name: "Bajo", instruments: [{ id: "i_cr_3", role: "bajo", instrument: "electrico", config: { strings: 4, pickup: "pasivo", source: "amp_di", capture: "amp_and_di" } }] },
    { id: "m_cr_4", name: "Batería", instruments: [{ id: "i_cr_4", role: "bateria", instrument: "standard", config: { shells: 5, mikingLevel: "estandar", hihat: true, crash: true, ride: true, capture: "bateria_estandar" } }] },
  ],
  stagePlot: {
    preset: "club", width: 800, height: 500,
    items: [
      { id: "s_cr_1", type: "mic-vocal", x: 380, y: 320, rotation: 0, label: "VOZ", scaleX: 1, scaleY: 1 },
      { id: "s_cr_2", type: "guitar-electric", x: 200, y: 260, rotation: 0, label: "GTR", scaleX: 1, scaleY: 1 },
      { id: "s_cr_3", type: "amp-guitar", x: 140, y: 170, rotation: 0, label: "AMP GTR", scaleX: 1, scaleY: 1 },
      { id: "s_cr_4", type: "bass-electric", x: 560, y: 260, rotation: 0, label: "BASS", scaleX: 1, scaleY: 1 },
      { id: "s_cr_5", type: "amp-bass", x: 640, y: 170, rotation: 0, label: "AMP BASS", scaleX: 1, scaleY: 1 },
      { id: "s_cr_6", type: "drum-kit-full", x: 380, y: 120, rotation: 0, label: "DRUMS", scaleX: 1, scaleY: 1 },
      { id: "s_cr_7", type: "monitor-wedge", x: 260, y: 400, rotation: 0, label: "MON1", scaleX: 1, scaleY: 1 },
      { id: "s_cr_8", type: "monitor-wedge", x: 500, y: 400, rotation: 0, label: "MON2", scaleX: 1, scaleY: 1 },
    ],
  },
  inputList: [
    { id: "in_cr_1", channel: 1, source: "Voz Lead", mic: "SM58", provider: "venue", position: "Centro", notes: "", musicianId: "m_cr_1", instrumentId: "i_cr_1" },
    { id: "in_cr_2", channel: 2, source: "Guitarra", mic: "SM57", provider: "venue", position: "Amp guitarra", notes: "", musicianId: "m_cr_2", instrumentId: "i_cr_2" },
    { id: "in_cr_3", channel: 3, source: "Bajo DI", mic: "DI Box Activa (Radial J48 / BSS AR-133 o eq.)", provider: "venue", position: "DI (post/pre)", notes: "DI activa recomendada", musicianId: "m_cr_3", instrumentId: "i_cr_3", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: "i_cr_3:bass:di", capture: "amp_and_di", orderHint: 30, origin: "preset" },
    { id: "in_cr_3b", channel: 4, source: "Bajo Amp", mic: "MD421 / SM57 (o eq.)", provider: "venue", position: "Amp bajo", notes: "", musicianId: "m_cr_3", instrumentId: "i_cr_3", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: "i_cr_3:bass:amp", capture: "amp_and_di", orderHint: 31, origin: "preset" },
    { id: "in_cr_4", channel: 5, source: "Kick", mic: "Beta 52", provider: "venue", position: "Bombo", notes: "", musicianId: "m_cr_4", instrumentId: "i_cr_4" },
    { id: "in_cr_5", channel: 6, source: "Snare", mic: "SM57", provider: "venue", position: "Caja", notes: "", musicianId: "m_cr_4", instrumentId: "i_cr_4" },
    { id: "in_cr_6", channel: 7, source: "OH L", mic: "Condenser", provider: "venue", position: "Overhead", notes: "", musicianId: "m_cr_4", instrumentId: "i_cr_4" },
    { id: "in_cr_7", channel: 8, source: "OH R", mic: "Condenser", provider: "venue", position: "Overhead", notes: "", musicianId: "m_cr_4", instrumentId: "i_cr_4" },
  ],
  monitors: [
    { id: "mon_cr_1", name: "Monitor Voz", type: "wedge", channels: [], notes: "Voz principal + guitarra" },
    { id: "mon_cr_2", name: "Monitor Guitarra", type: "wedge", channels: [], notes: "Voz + bajo" },
    { id: "mon_cr_3", name: "Monitor Bajo", type: "wedge", channels: [], notes: "Bombo + guitarra" },
    { id: "mon_cr_4", name: "Monitor Batería", type: "wedge", channels: [], notes: "Bajo + voz" },
  ],
  backline: {
    bandItems: [{ id: "bl_cr_1", text: "Guitarra + pedalboard", category: "instrumentos" }, { id: "bl_cr_2", text: "Bajo", category: "instrumentos" }, { id: "bl_cr_3", text: "Baquetas / breakables", category: "drums" }],
    venueItems: [{ id: "bl_cr_4", text: "Amp guitarra", category: "amps" }, { id: "bl_cr_5", text: "Amp bajo", category: "amps" }, { id: "bl_cr_6", text: "Batería completa", category: "drums" }, { id: "bl_cr_7", text: "4 monitores", category: "general" }, { id: "bl_cr_8", text: "Mics/DI según input list", category: "mics" }],
  },
};

const bandaCumbia: Rider = {
  artist: baseArtist(),
  lineup: [
    { id: "m_cu_1", name: "Voz Lead", instruments: [{ id: "i_cu_1", role: "voz", instrument: "lead", config: { mic: "sm58", capture: "voz_mic" } }] },
    { id: "m_cu_2", name: "Teclados", instruments: [{ id: "i_cu_2", role: "teclado", instrument: "workstation", config: { keys: 61, outputs: "stereo", stand: "double-x", capture: "teclado_stereo" } }] },
    { id: "m_cu_3", name: "Guitarra", instruments: [{ id: "i_cu_3", role: "guitarra", instrument: "electrica", config: { strings: 6, amps: 1, capture: "amp_mic_mono" } }] },
    { id: "m_cu_4", name: "Bajo", instruments: [{ id: "i_cu_4", role: "bajo", instrument: "electrico", config: { strings: 5, source: "amp_di", capture: "amp_and_di" } }] },
    { id: "m_cu_5", name: "Batería / Timbales", instruments: [{ id: "i_cu_5", role: "bateria", instrument: "standard", config: { shells: 5, mikingLevel: "estandar", hihat: true, crash: true, ride: true, capture: "bateria_estandar" } }, { id: "i_cu_5b", role: "percusion", instrument: "timbales-congas", config: { note: "timbales + congas" } }] },
  ],
  stagePlot: {
    preset: "club", width: 900, height: 520,
    items: [
      { id: "s_cu_1", type: "mic-vocal", x: 420, y: 340, rotation: 0, label: "VOZ", scaleX: 1, scaleY: 1 },
      { id: "s_cu_2", type: "synth", x: 650, y: 260, rotation: 0, label: "KEYS", scaleX: 1, scaleY: 1 },
      { id: "s_cu_3", type: "guitar-electric", x: 200, y: 280, rotation: 0, label: "GTR", scaleX: 1, scaleY: 1 },
      { id: "s_cu_4", type: "amp-guitar", x: 130, y: 190, rotation: 0, label: "AMP", scaleX: 1, scaleY: 1 },
      { id: "s_cu_5", type: "bass-electric", x: 560, y: 320, rotation: 0, label: "BASS", scaleX: 1, scaleY: 1 },
      { id: "s_cu_6", type: "amp-bass", x: 740, y: 190, rotation: 0, label: "AMP B", scaleX: 1, scaleY: 1 },
      { id: "s_cu_7", type: "drum-kit-full", x: 420, y: 120, rotation: 0, label: "DRUMS", scaleX: 1, scaleY: 1 },
      { id: "s_cu_8", type: "monitor-wedge", x: 260, y: 420, rotation: 0, label: "MON1", scaleX: 1, scaleY: 1 },
      { id: "s_cu_9", type: "monitor-wedge", x: 560, y: 420, rotation: 0, label: "MON2", scaleX: 1, scaleY: 1 },
    ],
  },
  inputList: [
    { id: "in_cu_1", channel: 1, source: "Voz Lead", mic: "SM58 / Beta58", provider: "venue", position: "Centro", notes: "", musicianId: "m_cu_1", instrumentId: "i_cu_1" },
    { id: "in_cu_2", channel: 2, source: "Teclado L", mic: "DI Box", provider: "venue", position: "Directo", notes: "", musicianId: "m_cu_2", instrumentId: "i_cu_2" },
    { id: "in_cu_3", channel: 3, source: "Teclado R", mic: "DI Box", provider: "venue", position: "Directo", notes: "", musicianId: "m_cu_2", instrumentId: "i_cu_2" },
    { id: "in_cu_4", channel: 4, source: "Guitarra", mic: "SM57", provider: "venue", position: "Amp", notes: "", musicianId: "m_cu_3", instrumentId: "i_cu_3" },
    { id: "in_cu_5", channel: 5, source: "Bajo DI", mic: "DI Box Activa (Radial J48 / BSS AR-133 o eq.)", provider: "venue", position: "DI (post/pre)", notes: "DI activa recomendada", musicianId: "m_cu_4", instrumentId: "i_cu_4", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: "i_cu_4:bass:di", capture: "amp_and_di", orderHint: 30, origin: "preset" },
    { id: "in_cu_5b", channel: 6, source: "Bajo Amp", mic: "MD421 / SM57 (o eq.)", provider: "venue", position: "Amp bajo", notes: "", musicianId: "m_cu_4", instrumentId: "i_cu_4", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: "i_cu_4:bass:amp", capture: "amp_and_di", orderHint: 31, origin: "preset" },
    { id: "in_cu_6", channel: 7, source: "Kick", mic: "Beta 52", provider: "venue", position: "Bombo", notes: "", musicianId: "m_cu_5", instrumentId: "i_cu_5" },
    { id: "in_cu_7", channel: 8, source: "Snare", mic: "SM57", provider: "venue", position: "Caja", notes: "", musicianId: "m_cu_5", instrumentId: "i_cu_5" },
    { id: "in_cu_8", channel: 9, source: "OH L", mic: "Condenser", provider: "venue", position: "OH", notes: "", musicianId: "m_cu_5", instrumentId: "i_cu_5" },
    { id: "in_cu_9", channel: 10, source: "OH R", mic: "Condenser", provider: "venue", position: "OH", notes: "", musicianId: "m_cu_5", instrumentId: "i_cu_5" },
    { id: "in_cu_10", channel: 11, source: "Timbales/Congas", mic: "SM57 x2", provider: "venue", position: "Percusión", notes: "", musicianId: "m_cu_5", instrumentId: "i_cu_5b" },
  ],
  monitors: [
    { id: "mon_cu_1", name: "Monitor Voz", type: "wedge", channels: [], notes: "Voz fuerte + teclado" },
    { id: "mon_cu_2", name: "Monitor Teclado", type: "wedge", channels: [], notes: "Voz + bajo" },
    { id: "mon_cu_3", name: "Monitor Bajo/Gtr", type: "wedge", channels: [], notes: "Bombo + voz" },
    { id: "mon_cu_4", name: "Monitor Batería", type: "wedge", channels: [], notes: "Bajo + teclado" },
  ],
  backline: {
    bandItems: [{ id: "bl_cu_1", text: "Teclado/workstation", category: "instrumentos" }, { id: "bl_cu_2", text: "Guitarra + pedales", category: "instrumentos" }, { id: "bl_cu_3", text: "Bajo", category: "instrumentos" }, { id: "bl_cu_4", text: "Timbales/congas (si aplica)", category: "drums" }],
    venueItems: [{ id: "bl_cu_5", text: "Amp guitarra", category: "amps" }, { id: "bl_cu_6", text: "Amp bajo", category: "amps" }, { id: "bl_cu_7", text: "Batería completa", category: "drums" }, { id: "bl_cu_8", text: "4 monitores", category: "general" }, { id: "bl_cu_9", text: "2 DI para teclado", category: "mics" }],
  },
};

const powerTrio: Rider = {
  artist: baseArtist(),
  lineup: [
    { id: "m_pt_1", name: "Voz / Guitarra", instruments: [
      { id: "i_pt_1v", role: "voz", instrument: "lead", config: { mic: "sm58", capture: "voz_mic" } },
      { id: "i_pt_1g", role: "guitarra", instrument: "electrica", config: { strings: 6, pickup: "pasivo", amps: 1, capture: "amp_mic_mono" } },
    ] },
    { id: "m_pt_2", name: "Bajo", instruments: [
      { id: "i_pt_2", role: "bajo", instrument: "electrico", config: { strings: 4, pickup: "pasivo", source: "amp_di", capture: "amp_and_di" } },
    ] },
    { id: "m_pt_3", name: "Batería", instruments: [
      { id: "i_pt_3", role: "bateria", instrument: "rock", config: { shells: 5, mikingLevel: "estandar", hihat: true, crash: true, ride: true, capture: "bateria_estandar" } },
    ] },
  ],
  stagePlot: {
    preset: "club", width: 800, height: 500,
    items: [
      { id: "s_pt_1", type: "mic-vocal", x: 380, y: 320, rotation: 0, label: "VOZ", scaleX: 1, scaleY: 1 },
      { id: "s_pt_2", type: "guitar-electric", x: 220, y: 260, rotation: 0, label: "GTR", scaleX: 1, scaleY: 1 },
      { id: "s_pt_3", type: "amp-guitar", x: 140, y: 170, rotation: 0, label: "AMP GTR", scaleX: 1, scaleY: 1 },
      { id: "s_pt_4", type: "bass-electric", x: 560, y: 270, rotation: 0, label: "BASS", scaleX: 1, scaleY: 1 },
      { id: "s_pt_5", type: "amp-bass", x: 640, y: 170, rotation: 0, label: "AMP B", scaleX: 1, scaleY: 1 },
      { id: "s_pt_6", type: "drum-kit-full", x: 400, y: 120, rotation: 0, label: "DRUMS", scaleX: 1, scaleY: 1 },
      { id: "s_pt_7", type: "monitor-wedge", x: 260, y: 400, rotation: 0, label: "MON1", scaleX: 1, scaleY: 1 },
      { id: "s_pt_8", type: "monitor-wedge", x: 520, y: 400, rotation: 0, label: "MON2", scaleX: 1, scaleY: 1 },
    ],
  },
  inputList: [
    { id: "in_pt_1", channel: 1, source: "Kick", mic: "Beta 52 / Audix D6 (o eq.)", provider: "venue", position: "Bombo", notes: "", musicianId: "m_pt_3", instrumentId: "i_pt_3", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "drum", sourceKey: "i_pt_3:dr:kick", capture: "bateria_estandar", orderHint: 10, origin: "preset" },
    { id: "in_pt_2", channel: 2, source: "Snare", mic: "SM57 (o eq.)", provider: "venue", position: "Caja top", notes: "", musicianId: "m_pt_3", instrumentId: "i_pt_3", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "drum", sourceKey: "i_pt_3:dr:snare", capture: "bateria_estandar", orderHint: 11, origin: "preset" },
    { id: "in_pt_3", channel: 3, source: "OH L", mic: "Condensador (SM81 / C1000s o eq.)", provider: "venue", position: "Overhead L", notes: "", musicianId: "m_pt_3", instrumentId: "i_pt_3", phantom: true, stand: "boom_alto", diType: "ninguna", lineType: "mic", channelKind: "drum", sourceKey: "i_pt_3:dr:ohl", capture: "bateria_estandar", orderHint: 15, origin: "preset" },
    { id: "in_pt_4", channel: 4, source: "OH R", mic: "Condensador (SM81 / C1000s o eq.)", provider: "venue", position: "Overhead R", notes: "", musicianId: "m_pt_3", instrumentId: "i_pt_3", phantom: true, stand: "boom_alto", diType: "ninguna", lineType: "mic", channelKind: "drum", sourceKey: "i_pt_3:dr:ohr", capture: "bateria_estandar", orderHint: 16, origin: "preset" },
    { id: "in_pt_5", channel: 5, source: "Bajo DI", mic: "DI Activa (Radial J48 / BSS AR-133 o eq.)", provider: "venue", position: "DI (post/pre)", notes: "DI activa recomendada", musicianId: "m_pt_2", instrumentId: "i_pt_2", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "instrument", sourceKey: "i_pt_2:bass:di", capture: "amp_and_di", orderHint: 30, origin: "preset" },
    { id: "in_pt_6", channel: 6, source: "Bajo Amp", mic: "MD421 / SM57 (o eq.)", provider: "venue", position: "Amp bajo", notes: "", musicianId: "m_pt_2", instrumentId: "i_pt_2", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: "i_pt_2:bass:amp", capture: "amp_and_di", orderHint: 31, origin: "preset" },
    { id: "in_pt_7", channel: 7, source: "Guitarra Amp", mic: "SM57 / e906 (o eq.)", provider: "venue", position: "Amp guitarra", notes: "", musicianId: "m_pt_1", instrumentId: "i_pt_1g", phantom: false, stand: "corto", diType: "ninguna", lineType: "mic", channelKind: "instrument", sourceKey: "i_pt_1g:gtr:amp", capture: "amp_mic_mono", orderHint: 40, origin: "preset" },
    { id: "in_pt_8", channel: 8, source: "Voz Lead", mic: "SM58 / Beta 58A (o eq.)", provider: "venue", position: "Centro / boom", notes: "", musicianId: "m_pt_1", instrumentId: "i_pt_1v", phantom: false, stand: "boom", diType: "ninguna", lineType: "mic", channelKind: "vocal", sourceKey: "i_pt_1v:voz", capture: "voz_mic", orderHint: 80, origin: "preset" },
  ],
  monitors: [
    { id: "mon_pt_1", mixNumber: 1, name: "Monitor Voz/Gtr", type: "wedge", channels: [], notes: "Voz propia arriba + bajo", musicianId: "m_pt_1", provider: "venue" },
    { id: "mon_pt_2", mixNumber: 2, name: "Monitor Bajo", type: "wedge", channels: [], notes: "Bombo + guitarra + voz", musicianId: "m_pt_2", provider: "venue" },
    { id: "mon_pt_3", mixNumber: 3, name: "Monitor Batería", type: "wedge", channels: [], notes: "Bajo + voz", musicianId: "m_pt_3", provider: "venue" },
  ],
  backline: {
    bandItems: [{ id: "bl_pt_1", text: "Guitarra + pedalboard", category: "instrumentos" }, { id: "bl_pt_2", text: "Bajo", category: "instrumentos" }, { id: "bl_pt_3", text: "Baquetas / breakables", category: "drums" }],
    venueItems: [{ id: "bl_pt_4", text: "Amp guitarra — ref: Fender Hot Rod / Vox AC15 (o eq.)", category: "amps" }, { id: "bl_pt_5", text: "Amp bajo — ref: Ampeg / Fender Rumble (o eq.)", category: "amps" }, { id: "bl_pt_6", text: "Batería completa", category: "drums" }, { id: "bl_pt_7", text: "3 monitores wedge", category: "monitoreo" }, { id: "bl_pt_8", text: "DIs y micrófonos según input list", category: "mics" }],
  },
};

const djVoz: Rider = {
  artist: baseArtist(),
  lineup: [
    { id: "m_dj_1", name: "DJ / Secuencias", instruments: [
      { id: "i_dj_1", role: "dj", instrument: "controladora-laptop", config: { outputs: "stereo", capture: "dj_stereo" } },
    ] },
    { id: "m_dj_2", name: "Voz Lead", instruments: [
      { id: "i_dj_2", role: "voz", instrument: "lead", config: { mic: "sm58", capture: "voz_mic" } },
    ] },
  ],
  stagePlot: {
    preset: "club", width: 800, height: 500,
    items: [
      { id: "s_dj_1", type: "dj-booth", x: 520, y: 220, rotation: 0, label: "DJ", scaleX: 1, scaleY: 1 },
      { id: "s_dj_2", type: "mic-vocal", x: 300, y: 300, rotation: 0, label: "VOZ", scaleX: 1, scaleY: 1 },
      { id: "s_dj_3", type: "monitor-wedge", x: 260, y: 400, rotation: 0, label: "MON1", scaleX: 1, scaleY: 1 },
      { id: "s_dj_4", type: "monitor-wedge", x: 520, y: 400, rotation: 0, label: "MON2", scaleX: 1, scaleY: 1 },
    ],
  },
  inputList: [
    { id: "in_dj_1", channel: 1, source: "DJ / Secuencias L", mic: "DI Box Activa (o eq.)", provider: "banda", position: "Salida L", notes: "DJ/secuencia estéreo", musicianId: "m_dj_1", instrumentId: "i_dj_1", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "dj", sourceKey: "i_dj_1:dj:l", capture: "dj_stereo", orderHint: 70, origin: "preset" },
    { id: "in_dj_2", channel: 2, source: "DJ / Secuencias R", mic: "DI Box Activa (o eq.)", provider: "banda", position: "Salida R", notes: "DJ/secuencia estéreo", musicianId: "m_dj_1", instrumentId: "i_dj_1", phantom: true, stand: "ninguno", diType: "activa", lineType: "di", channelKind: "dj", sourceKey: "i_dj_1:dj:r", capture: "dj_stereo", orderHint: 70, origin: "preset" },
    { id: "in_dj_3", channel: 3, source: "Voz Lead", mic: "SM58 / Beta 58A (o eq.)", provider: "venue", position: "Centro / boom", notes: "", musicianId: "m_dj_2", instrumentId: "i_dj_2", phantom: false, stand: "boom", diType: "ninguna", lineType: "mic", channelKind: "vocal", sourceKey: "i_dj_2:voz", capture: "voz_mic", orderHint: 80, origin: "preset" },
  ],
  monitors: [
    { id: "mon_dj_1", mixNumber: 1, name: "Monitor DJ", type: "wedge", channels: [], notes: "Voz + pista (referencia)", musicianId: "m_dj_1", provider: "venue" },
    { id: "mon_dj_2", mixNumber: 2, name: "Monitor Voz", type: "wedge", channels: [], notes: "Voz propia arriba + pista", musicianId: "m_dj_2", provider: "venue" },
  ],
  backline: {
    bandItems: [{ id: "bl_dj_1", text: "Controladora/laptop DJ + cables", category: "instrumentos" }],
    venueItems: [{ id: "bl_dj_2", text: "2x DI box activa (estéreo) — o eq.", category: "mics" }, { id: "bl_dj_3", text: "1 micrófono vocal + atril boom", category: "mics" }, { id: "bl_dj_4", text: "Mesa firme para DJ + 2 tomas 220V", category: "otros" }, { id: "bl_dj_5", text: "2 monitores wedge", category: "monitoreo" }],
  },
};

export const PRESETS: Preset[] = [
  {
    id: "trio-jazz",
    name: "Trío de Jazz",
    description: "Guitarra, bajo/contrabajo y batería (formato jazz club).",
    rider: clone(trioJazz),
  },
  {
    id: "cuarteto-jazz",
    name: "Cuarteto de Jazz",
    description: "Saxofón, teclado, bajo eléctrico y batería (formato club).",
    rider: clone({ ...jazz, artist: baseArtist() }),
  },
  {
    id: "cuarteto-rock",
    name: "Cuarteto de Rock",
    description: "Voz, guitarra eléctrica, bajo y batería.",
    rider: clone(cuartetoRock),
  },
  {
    id: "banda-rock-estilo-bar",
    name: "Banda de Rock (2 guitarras + voz)",
    description: "2 guitarras/voz, bajo 5c y batería — formato rock (referencia real).",
    rider: clone({ ...rock, artist: baseArtist() }),
  },
  {
    id: "duo-guitarra-voz",
    name: "Dúo Guitarra + Voz",
    description: "Dos voces con guitarras electroacústicas.",
    rider: clone({
      artist: baseArtist(),
      lineup: [
        { id: "m_duo_1", name: "Voz / Guitarra 1", instruments: [{ id: "i_duo_1v", role: "voz", instrument: "solo", config: { mic: "sm58" } }, { id: "i_duo_1g", role: "guitarra", instrument: "electroacustica", config: { strings: 6, source: "di", pickup: "pasivo", capture: "di_activa" } }] },
        { id: "m_duo_2", name: "Voz / Guitarra 2", instruments: [{ id: "i_duo_2v", role: "voz", instrument: "solo", config: { mic: "sm58" } }, { id: "i_duo_2g", role: "guitarra", instrument: "electroacustica", config: { strings: 6, source: "di", pickup: "pasivo", capture: "di_activa" } }] },
      ],
      inputList: [
        { id: "in_d1", channel: 1, source: "Voz 1", mic: "SM58", provider: "venue", position: "Boom stand", notes: "", musicianId: "m_duo_1", instrumentId: "i_duo_1v" },
        { id: "in_d2", channel: 2, source: "Gtr Acústica 1", mic: "DI Box", provider: "banda", position: "Directo", notes: "", musicianId: "m_duo_1", instrumentId: "i_duo_1g" },
        { id: "in_d3", channel: 3, source: "Voz 2", mic: "SM58", provider: "venue", position: "Boom stand", notes: "", musicianId: "m_duo_2", instrumentId: "i_duo_2v" },
        { id: "in_d4", channel: 4, source: "Gtr Acústica 2", mic: "DI Box", provider: "banda", position: "Directo", notes: "", musicianId: "m_duo_2", instrumentId: "i_duo_2g" },
      ],
      stagePlot: { preset: "club", width: 800, height: 500, items: [
        { id: "s_d1", type: "mic-vocal", x: 300, y: 300, rotation: 0, label: "VOZ1", scaleX: 1, scaleY: 1 },
        { id: "s_d2", type: "mic-vocal", x: 500, y: 300, rotation: 0, label: "VOZ2", scaleX: 1, scaleY: 1 },
        { id: "s_d3", type: "guitar-acoustic", x: 260, y: 230, rotation: 0, label: "GTR1", scaleX: 1, scaleY: 1 },
        { id: "s_d4", type: "guitar-acoustic", x: 540, y: 230, rotation: 0, label: "GTR2", scaleX: 1, scaleY: 1 },
      ] },
      monitors: [ { id: "mon_d1", name: "Monitor 1", type: "wedge", channels: [], notes: "Mix compartido" } ],
      backline: { bandItems: [{id:"bl_d1",text:"2 guitarras electroacústicas",category:"instrumentos"},{id:"bl_d2",text:"2 pedestales boom",category:"mics"}], venueItems: [{id:"bl_d3",text:"2 DI box",category:"instrumentos"},{id:"bl_d4",text:"2 micrófonos vocales",category:"mics"},{id:"bl_d5",text:"1 monitor wedge",category:"general"}] },
    }),
  },
  {
    id: "banda-cumbia",
    name: "Banda de Cumbia",
    description: "Voz, teclados, guitarra, bajo y batería/percusión.",
    rider: clone(bandaCumbia),
  },
  {
    id: "power-trio",
    name: "Power Trío",
    description: "Voz/guitarra, bajo y batería (formato rock/power).",
    rider: clone(powerTrio),
  },
  {
    id: "dj-voz",
    name: "Solista Urbano / DJ + Voz",
    description: "DJ/secuencias estéreo + voz lead (formato urbano/solista).",
    rider: clone(djVoz),
  },
];
