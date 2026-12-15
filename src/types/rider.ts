export interface Artist {
  name: string;
  contact: string;
  date: string;
  version: string;
  description: string;
}

export interface InstrumentConfig {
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
}

export interface StagePlot {
  preset: string;
  width: number;
  height: number;
  items: StageItem[];
}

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
}

export interface MonitorMix {
  id: string;
  name: string;
  type: string;
  channels: Array<string | number>;
  notes?: string;
  musicianId?: string;
  instrumentId?: string;
}

export interface BacklineItem {
  id: string;
  text: string;
  category?: string;
  musicianId?: string;
  instrumentId?: string;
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
  [key: string]: unknown; // preserve unknown top-level fields for round-trip
}

export const EMPTY_RIDER: Rider = {
  artist: { name: "", contact: "", date: "", version: "1", description: "" },
  lineup: [],
  stagePlot: { preset: "club", width: 800, height: 500, items: [] },
  inputList: [],
  monitors: [],
  backline: { bandItems: [], venueItems: [] },
};
