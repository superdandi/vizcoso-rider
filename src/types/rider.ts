export type VenueTier = "autogestionado" | "club" | "festival";

export interface LogoAsset {
  dataUrl: string;
  name: string;
  mime: "image/png" | "image/jpeg" | "image/webp";
  width: number;
  height: number;
  bytes: number;
  updatedAt: string;
  invertOnPrint?: boolean;
}

export interface Artist {
  name: string;
  contact: string;
  date: string;
  version: string;
  description: string;
  eventName?: string;
  contactName?: string;
  phone?: string;
  email?: string;
  logo?: LogoAsset | null;
}

export interface Meta {
  schemaVersion: number;
  app: "vizcoso-rider";
  presetId?: string;
  venueTier?: VenueTier;
  createdWith?: string;
}

export interface TechnicalSpecs {
  fohConsoleMin?: string;
  fohConsolePreferred?: string;
  monitorsConsole?: string;
  paNotes?: string;
  totalPower220V?: string;
  powerOutlets?: string;
  soundcheckMinutes?: number;
  stagehands?: string;
  generalNotes?: string;
}

export type CaptureId =
  | "voz_mic"
  | "amp_mic_mono"
  | "amp_mic_dual"
  | "amp_stereo"
  | "di_mono"
  | "di_stereo"
  | "amp_and_di"
  | "wet_dry"
  | "wet_dry_wet"
  | "di_activa"
  | "xrl_directo"
  | "mic_condensador"
  | "di_y_mic"
  | "bateria_minimo"
  | "bateria_estandar"
  | "bateria_completo"
  | "teclado_mono"
  | "teclado_stereo"
  | "teclado_multi"
  | "dj_stereo"
  | "dj_mono"
  | "perc_mono"
  | "perc_stereo"
  | "generico";

export interface InstrumentConfig {
  capture?: CaptureId | string;
  pickup?: "pasiva" | "activa" | "piezo" | "mic_interno" | "na" | string;
  diPreference?: "activa" | "pasiva" | "xrl_directo" | "auto" | string;
  ampMic?: string;
  micModel?: string;
  stereo?: boolean;
  outputs?: "mono" | "stereo" | "multi" | string;
  channelsOut?: number;
  mikingLevel?: "minimo" | "estandar" | "completo" | string;
  needsDI?: boolean;
  needsAmp?: boolean;
  wireless?: boolean;
  rfNotes?: string;
  triggers?: "none" | "mono" | "stereo" | string;
  note?: string;
  [key: string]: string | number | boolean | string[] | undefined;
}

export interface Instrument {
  id: string;
  role: string;
  instrument: string;
  config: InstrumentConfig;
}

export interface Musician {
  id: string;
  name: string;
  instruments: Instrument[];
}

export interface StageItem {
  id: string;
  type: string;
  x: number;
  y: number;
  rotation: number;
  label: string;
  scaleX: number;
  scaleY: number;
  powerDrop?: boolean;
}

export interface StagePlot {
  preset: string;
  width: number;
  height: number;
  items: StageItem[];
}

export type StandType = "boom" | "recto" | "corto" | "boom_alto" | "pinza" | "ninguno" | "a_definir";
export type LineType = "mic" | "line" | "di";
export type DiType = "activa" | "pasiva" | "xrl_directo" | "ninguna";
export type ChannelKind = "vocal" | "instrument" | "drum" | "perc" | "dj" | "fx" | "monitor" | "other";

export interface InputChannel {
  id: string;
  channel: number;
  source: string;
  mic: string;
  provider: string;
  position: string;
  notes: string;
  musicianId: string;
  instrumentId: string;
  phantom?: boolean;
  stand?: StandType;
  diType?: DiType;
  lineType?: LineType;
  channelKind?: ChannelKind;
  sourceKey?: string;
  capture?: string;
  orderHint?: number;
  locked?: boolean;
  customEdited?: boolean;
  origin?: "manual" | "generated" | "preset";
}

export interface MonitorMix {
  id: string;
  name: string;
  type: string;
  channels: Array<string | number>;
  notes?: string;
  musicianId?: string;
  instrumentId?: string;
  mixNumber?: number;
  stereo?: boolean;
  provider?: "venue" | "banda" | "a_definir";
  wants?: string[];
}

export interface BacklineItem {
  id: string;
  text: string;
  category?: string;
  musicianId?: string;
  instrumentId?: string;
  provider?: "banda" | "venue";
  qty?: number;
  power220V?: boolean;
  linkedTo?: { musicianId?: string; instrumentId?: string; channelId?: string };
  source?: "manual" | "auto";
}

export interface Backline {
  bandItems: BacklineItem[];
  venueItems: BacklineItem[];
}

export interface Rider {
  artist: Artist;
  lineup: Musician[];
  stagePlot: StagePlot;
  inputList: InputChannel[];
  monitors: MonitorMix[];
  backline: Backline;
  createdAt?: string;
  updatedAt?: string;
  meta?: Meta;
  technicalSpecs?: TechnicalSpecs;
  [key: string]: unknown; // preserve unknown top-level fields for round-trip
}

export const SCHEMA_VERSION = 2;

export const EMPTY_RIDER: Rider = {
  meta: { schemaVersion: SCHEMA_VERSION, app: "vizcoso-rider", venueTier: "club" },
  artist: { name: "", contact: "", date: "", version: "1", description: "", logo: null },
  lineup: [],
  stagePlot: { preset: "club", width: 800, height: 500, items: [] },
  inputList: [],
  monitors: [],
  backline: { bandItems: [], venueItems: [] },
  technicalSpecs: { generalNotes: "" },
};
