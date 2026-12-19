"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, Upload, Plus, Trash2, FilePlus2, Music2, Mic2, MonitorSpeaker, Box, Eye, Layout, ListMusic, Info, Lock, Unlock } from "lucide-react";
import type { Rider, Musician, Instrument, InputChannel, MonitorMix, StageItem, VenueTier } from "@/types/rider";
import { EMPTY_RIDER } from "@/types/rider";
import { parseRider, downloadRider, readRiderFile } from "@/lib/riderIO";
import { uid } from "@/lib/id";
import { PRESETS } from "@/data/presets";
import { STAGE_ICONS, STAGE_ITEM_TYPES, StageIcon } from "@/components/stage/stageIcons";
import { processLogoFile } from "@/lib/logo";
import { expandInstrumentToChannels } from "@/lib/capture/engine";
import { renumberChannels } from "@/lib/capture/sort";
import { normalizeRole, CAPTURE_OPTIONS, MIC_SUGGESTIONS, AMP_SUGGESTIONS, INSTRUMENT_CATALOG, getTypesForRole, getDefaultInstrument, resolveInstrumentSelection, getInstrumentDef } from "@/lib/capture/catalog";
import { validateRider, riderStats } from "@/lib/capture/validate";

const TABS = [
  { id: "info", label: "Info", icon: Info },
  { id: "lineup", label: "Lineup", icon: Music2 },
  { id: "stage", label: "Stage Plot", icon: Layout },
  { id: "inputs", label: "Input List", icon: ListMusic },
  { id: "monitors", label: "Monitores", icon: MonitorSpeaker },
  { id: "backline", label: "Backline", icon: Box },
  { id: "preview", label: "Preview", icon: Eye },
] as const;

type TabId = typeof TABS[number]["id"];

const STORAGE_KEY = "vizcoso-rider-draft";

function emptyRider(): Rider {
  return JSON.parse(JSON.stringify({ ...EMPTY_RIDER, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }));
}

export default function RiderApp() {
  const [rider, setRider] = useState<Rider>(emptyRider());
  const [tab, setTab] = useState<TabId>("info");
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // autosave draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setRider(parseRider(raw));
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rider));
    } catch {
      // quota: retry without logo
      try {
        const slim = JSON.parse(JSON.stringify(rider));
        if (slim?.artist?.logo) { slim.artist.logo = null; localStorage.setItem(STORAGE_KEY, JSON.stringify(slim)); }
      } catch { /* ignore */ }
    }
  }, [rider]);

  function flash(msg: string) { setNotice(msg); setTimeout(() => setNotice(null), 2200); }

  function update(mut: (d: Rider) => void) {
    setRider((prev) => {
      const next: Rider = JSON.parse(JSON.stringify(prev));
      mut(next);
      next.updatedAt = new Date().toISOString();
      return next;
    });
  }

  async function handleLoad(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const loaded = await readRiderFile(f);
      setRider(loaded);
      setTab("info");
      flash("Rider cargado.");
    } catch {
      flash("Error: no se pudo leer el JSON.");
    } finally {
      e.target.value = "";
    }
  }

  function handleNew() {
    if (!confirm("¿Crear un rider nuevo? Se perderán los cambios no exportados.")) return;
    setRider(emptyRider());
    setTab("info");
    flash("Nuevo rider creado.");
  }

  function applyPreset(presetId: string) {
    const p = PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    if (!confirm(`Cargar preset "${p.name}"? Esto reemplazará el lineup, stage plot e input list actuales (se conserva Info).`)) return;
    const pr: Rider = JSON.parse(JSON.stringify(p.rider));
    // fresh ids to avoid collisions
    const idMap = new Map<string, string>();
    const fresh = (old: string, prefix: string) => { if (!idMap.has(old)) idMap.set(old, uid(prefix)); return idMap.get(old)!; };
    pr.lineup = pr.lineup.map((m) => { const mid = fresh(m.id, "m"); return { ...m, id: mid, instruments: m.instruments.map((ins) => ({ ...ins, id: fresh(ins.id, "ins") })) }; });
    pr.inputList = pr.inputList.map((inp) => ({ ...inp, id: fresh(inp.id, "in"), musicianId: idMap.get(inp.musicianId) || inp.musicianId, instrumentId: idMap.get(inp.instrumentId) || inp.instrumentId }));
    pr.stagePlot = { ...pr.stagePlot, items: pr.stagePlot.items.map((it) => ({ ...it, id: fresh(it.id, "st") })) };
    pr.monitors = (pr.monitors || []).map((mo) => ({ ...mo, id: fresh(mo.id, "mon"), musicianId: mo.musicianId ? (idMap.get(mo.musicianId) || mo.musicianId) : undefined, instrumentId: mo.instrumentId ? (idMap.get(mo.instrumentId) || mo.instrumentId) : undefined, channels: Array.isArray(mo.channels) ? mo.channels.map((c) => (typeof c === 'string' ? (idMap.get(c) || c) : c)) : [] }));
    pr.backline = { bandItems: (pr.backline?.bandItems || []).map((b) => ({ ...b, id: fresh(b.id, "bl"), musicianId: b.musicianId ? (idMap.get(b.musicianId) || b.musicianId) : undefined, instrumentId: b.instrumentId ? (idMap.get(b.instrumentId) || b.instrumentId) : undefined })), venueItems: (pr.backline?.venueItems || []).map((b) => ({ ...b, id: fresh(b.id, "bl"), musicianId: b.musicianId ? (idMap.get(b.musicianId) || b.musicianId) : undefined, instrumentId: b.instrumentId ? (idMap.get(b.instrumentId) || b.instrumentId) : undefined })) };
    update((d) => {
      d.lineup = pr.lineup;
      d.stagePlot = pr.stagePlot;
      d.inputList = pr.inputList;
      d.monitors = pr.monitors;
      d.backline = pr.backline;
    });
    flash(`Preset "${p.name}" cargado.`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      {/* Header */}
      <header className="no-print mb-6 flex flex-col gap-4 border-b border-[#2a2a4a] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs tracking-[0.25em] text-neon-cyan">VIZCOSO ENTERTAINMENT</p>
          <h1 className="neon-title glitch-text mt-1 font-heading text-4xl font-bold uppercase tracking-wider text-neon-magenta sm:text-5xl" data-text="RIDER TÉCNICO">
            RIDER TÉCNICO
          </h1>
          <p className="mt-2 font-mono text-sm text-text-dim">// generador de riders técnicos profesionales</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleLoad} />
          <button className="btn-neon btn-neon-cyan" onClick={() => fileRef.current?.click()}><Upload size={15} /> Cargar rider</button>
          <button className="btn-neon btn-neon-amber" onClick={handleNew}><FilePlus2 size={15} /> Nuevo rider</button>
          <button className="btn-neon btn-neon-solid" onClick={() => { downloadRider(rider); flash("Rider exportado."); }}><Download size={15} /> Guardar / Exportar</button>
        </div>
      </header>

      {notice && <div className="no-print mb-4 border border-neon-cyan/40 bg-cyan-950/30 px-4 py-2 font-mono text-sm text-neon-cyan">{notice}</div>}

      {/* Tabs */}
      <nav className="no-print mb-4 flex gap-1 overflow-x-auto border-b border-[#2a2a4a]">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`tab-btn flex items-center gap-2 ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </nav>

      <div className="no-print mb-5 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-text-dim border border-[#2a2a4a] bg-black/20 px-3 py-2">
        <span>Músicos: <span className="text-neon-cyan">{rider.lineup.length}</span></span>
        <span>Instrumentos: <span className="text-neon-cyan">{rider.lineup.reduce((a,m)=>a+m.instruments.length,0)}</span></span>
        <span>Canales: <span className="text-neon-cyan">{rider.inputList.length}</span></span>
        <span>+48V: <span className="text-neon-amber">{rider.inputList.filter(c=>c.phantom).length}</span></span>
        <span className="text-text-dim/80">Modelo: <span className="text-neon-magenta/80">músico → instrumentos → canales</span></span>
      </div>

      {/* Content */}
      <div className="min-h-[55vh]">
        {tab === "info" && <InfoTab rider={rider} update={update} />}
        {tab === "lineup" && <LineupTab rider={rider} update={update} applyPreset={applyPreset} />}
        {tab === "stage" && <StageTab rider={rider} update={update} />}
        {tab === "inputs" && <InputsTab rider={rider} update={update} />}
        {tab === "monitors" && <MonitorsTab rider={rider} update={update} />}
        {tab === "backline" && <BacklineTab rider={rider} update={update} />}
        {tab === "preview" && <PreviewTab rider={rider} />}
      </div>

      <footer className="no-print mt-12 border-t border-[#2a2a4a] pt-4 font-mono text-xs text-text-dim flex flex-wrap items-center justify-between gap-2">
        <span>VIZCOSO RIDER — generador de riders técnicos</span>
        <span className="text-neon-magenta/70">los datos se guardan en tu navegador · exporta tu JSON para respaldo</span>
      </footer>
      <div className="print-only mt-6 font-mono text-[10px] text-gray-500">Generado con VIZCOSO RIDER</div>
    </div>
  );
}

/* ---------------- INFO ---------------- */
function InfoTab({ rider, update }: { rider: Rider; update: (m: (d: Rider) => void) => void }) {
  const a = rider.artist;
  const set = (k: keyof Rider["artist"], v: string) => update((d) => { (d.artist as any)[k] = v; });
  const tier = rider.meta?.venueTier || "club";
  const setTier = (v: VenueTier) => update((d) => { d.meta = { ...(d.meta || { schemaVersion: 2, app: 'vizcoso-rider' }), schemaVersion: 2, app: 'vizcoso-rider', venueTier: v }; });
  const logoRef = useRef<HTMLInputElement>(null);
  const [logoErr, setLogoErr] = useState<string | null>(null);

  async function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setLogoErr(null);
    try {
      const logo = await processLogoFile(f);
      update((d) => { d.artist.logo = { ...logo, invertOnPrint: d.artist.logo?.invertOnPrint || false }; });
    } catch (err: any) {
      setLogoErr(err?.message || "No se pudo cargar el logo.");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <section className="animate-fade-up">
      <h2 className="section-title">Info <span className="text-neon-cyan">//</span> Proyecto</h2>
      <p className="section-sub">Datos generales de la banda / artista y del show.</p>
      <div className="card-cyber card-glow mt-6 grid gap-5 p-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="field-label">Nombre de la banda / artista</label>
          <input className="field-input" placeholder="Ej: Estilo Bar" value={a.name} onChange={(e) => set("name", e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="field-label">Descripción / notas del show</label>
          <textarea className="field-input" placeholder="Formato, estilo, notas generales..." value={a.description} onChange={(e) => set("description", e.target.value)} />
        </div>
        <div>
          <label className="field-label">Contacto</label>
          <input className="field-input" placeholder="correo / teléfono" value={a.contact} onChange={(e) => set("contact", e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="field-label">Fecha</label>
            <input className="field-input" type="date" value={a.date} onChange={(e) => set("date", e.target.value)} />
          </div>
          <div>
            <label className="field-label">Versión</label>
            <input className="field-input" placeholder="1" value={a.version} onChange={(e) => set("version", e.target.value)} />
          </div>
        </div>
        <div>
          <label className="field-label">Escala / tipo de venue</label>
          <select className="field-input" value={tier} onChange={(e) => setTier(e.target.value as VenueTier)}>
            <option value="autogestionado">Autogestionado / venue pequeño (mínimo, bajo costo)</option>
            <option value="club">Club / sala mediana</option>
            <option value="festival">Festival / teatro grande</option>
          </select>
          <p className="mt-1 font-mono text-[10px] text-text-dim">Ajusta defaults de microfonía, DI y backline sugerido.</p>
        </div>
        <div>
          <label className="field-label">Logo de la banda (opcional, se guarda en el JSON)</label>
          <div className="flex items-start gap-4">
            <div className="flex h-24 w-40 items-center justify-center border border-[#2a2a4a] bg-black/30 p-2">
              {a.logo?.dataUrl ? (
                <img src={a.logo.dataUrl} alt="Logo banda" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="font-mono text-[10px] text-text-dim text-center">sin logo</span>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <input ref={logoRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={onLogo} />
              <button className="btn-neon btn-neon-cyan btn-sm" onClick={() => logoRef.current?.click()}>Subir / reemplazar logo</button>
              {a.logo && <button className="btn-neon btn-neon-amber btn-sm" onClick={() => update((d) => { d.artist.logo = null; })}>Quitar logo</button>}
              {a.logo && (
                <label className="font-mono text-[10px] text-text-dim flex items-center gap-2">
                  <input type="checkbox" checked={!!a.logo.invertOnPrint} onChange={(e) => update((d) => { if (d.artist.logo) d.artist.logo.invertOnPrint = e.target.checked; })} />
                  Invertir en impresión (para logos blancos)
                </label>
              )}
              {a.logo && <span className="font-mono text-[10px] text-text-dim">{a.logo.width}x{a.logo.height}px · ~{Math.round((a.logo.bytes||0)/1024)}KB</span>}
            </div>
          </div>
          <p className="mt-2 font-mono text-[10px] text-text-dim">El logo se redimensiona en tu navegador (máx 320px) y se guarda dentro del JSON. Si el almacenamiento local se llena, el autosave omitirá el logo (exporta el JSON para conservarlo).</p>
          {logoErr && <p className="mt-1 font-mono text-[10px] text-neon-amber">{logoErr}</p>}
        </div>
      </div>

      <div className="card-cyber card-glow mt-6 p-6">
        <h3 className="font-heading text-lg font-bold uppercase tracking-wider text-neon-cyan mb-4">Specs técnicas / logística</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="field-label">Consola FOH (mínimo / preferida)</label>
            <input className="field-input" placeholder="Ej: min 16ch / preferida X32, M32..." value={rider.technicalSpecs?.fohConsoleMin || ''} onChange={(e) => update((d) => { d.technicalSpecs = { ...(d.technicalSpecs||{}), fohConsoleMin: e.target.value }; })} />
          </div>
          <div>
            <label className="field-label">Consola monitores</label>
            <input className="field-input" placeholder="Ej: 4 aux mínimo / consola dedicada" value={rider.technicalSpecs?.monitorsConsole || ''} onChange={(e) => update((d) => { d.technicalSpecs = { ...(d.technicalSpecs||{}), monitorsConsole: e.target.value }; })} />
          </div>
          <div>
            <label className="field-label">Potencia / PA</label>
            <input className="field-input" placeholder="Ej: PA adecuado a sala, subs recomendados..." value={rider.technicalSpecs?.paNotes || ''} onChange={(e) => update((d) => { d.technicalSpecs = { ...(d.technicalSpecs||{}), paNotes: e.target.value }; })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Tomas 220V escenario</label>
              <input className="field-input" placeholder="Ej: 6 tomas" value={rider.technicalSpecs?.powerOutlets || ''} onChange={(e) => update((d) => { d.technicalSpecs = { ...(d.technicalSpecs||{}), powerOutlets: e.target.value }; })} />
            </div>
            <div>
              <label className="field-label">Soundcheck (min)</label>
              <input className="field-input" type="number" placeholder="30" value={rider.technicalSpecs?.soundcheckMinutes ?? ''} onChange={(e) => update((d) => { d.technicalSpecs = { ...(d.technicalSpecs||{}), soundcheckMinutes: e.target.value === '' ? undefined : Number(e.target.value) }; })} />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="field-label">Notas técnicas generales</label>
            <textarea className="field-input" placeholder="Cargas eléctricas, backline crítico, horario de montaje, etc." value={rider.technicalSpecs?.generalNotes || ''} onChange={(e) => update((d) => { d.technicalSpecs = { ...(d.technicalSpecs||{}), generalNotes: e.target.value }; })} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- LINEUP ---------------- */
function LineupTab({ rider, update, applyPreset }: { rider: Rider; update: (m: (d: Rider) => void) => void; applyPreset: (id: string) => void }) {
  const [presetId, setPresetId] = useState(PRESETS[0]?.id || "");
  const tier = (rider.meta?.venueTier || 'club') as VenueTier;
  function addMusician() {
    update((d) => { d.lineup.push({ id: uid("m"), name: "", instruments: [{ id: uid("ins"), role: "voz", instrument: "principal", config: { capture: "voz_mic" } }] }); });
  }
  function removeMusician(id: string) {
    update((d) => { d.lineup = d.lineup.filter((m) => m.id !== id); d.inputList = d.inputList.filter((i) => i.musicianId !== id); });
  }
  function addInstrument(mid: string) {
    update((d) => {
      const m = d.lineup.find((x) => x.id === mid);
      if (!m) return;
      const def = getDefaultInstrument(); // guitarra electrica por defecto (instrumento real)
      m.instruments.push({ id: uid("ins"), role: def.role, instrument: def.instrument, config: { ...(def.config || {}) } });
    });
  }
  function removeInstrument(mid: string, iid: string) {
    update((d) => { const m = d.lineup.find((x) => x.id === mid); if (!m) return; m.instruments = m.instruments.filter((i) => i.id !== iid); d.inputList = d.inputList.filter((i) => i.instrumentId !== iid); });
  }
  function setMusician(mid: string, name: string) { update((d) => { const m = d.lineup.find((x) => x.id === mid); if (m) m.name = name; }); }
  function setInst(mid: string, iid: string, patch: Partial<Instrument>) { update((d) => { const m = d.lineup.find((x) => x.id === mid); const ins = m?.instruments.find((i) => i.id === iid); if (ins) Object.assign(ins, patch); }); }
  function setInstConfig(mid: string, iid: string, patch: Record<string, any>) { update((d) => { const m = d.lineup.find((x) => x.id === mid); const ins = m?.instruments.find((i) => i.id === iid); if (ins) ins.config = { ...(ins.config || {}), ...patch }; }); }

  function onInstrumentRoleChange(mid: string, iid: string, roleValue: string) {
    update((d) => {
      const m = d.lineup.find((x) => x.id === mid);
      const ins = m?.instruments.find((i) => i.id === iid);
      if (!ins) return;
      if (roleValue === "otro") {
        const prevLabel = ins.role && ins.role !== 'otro' ? ins.role : '';
        ins.role = "otro";
        ins.instrument = (ins.instrument && !["standard","custom","principal"].includes(ins.instrument)) ? ins.instrument : (prevLabel || "custom");
        ins.config = { ...(ins.config || {}), capture: (ins.config?.capture && ins.config.capture !== "voz_mic") ? ins.config.capture : "generico" };
        return;
      }
      const def = INSTRUMENT_CATALOG.find((x) => x.role === roleValue);
      const t = def?.types[0];
      ins.role = roleValue;
      ins.instrument = t?.value || "standard";
      ins.config = { ...(ins.config || {}) };
      if (t?.defaultCapture) ins.config.capture = t.defaultCapture;
      // apply default config hints without clobbering notes
      if (t?.defaultConfig) {
        for (const [k, v] of Object.entries(t.defaultConfig)) {
          if (ins.config[k] === undefined || ins.config[k] === "" || k === "capture") ins.config[k] = v as any;
        }
      }
      // special sensible defaults
      if (roleValue === "bateria" && ins.instrument === "electronica") { ins.config.capture = "teclado_stereo"; ins.config.mikingLevel = undefined; }
      if (roleValue === "bateria" && (ins.instrument === "acustica" || ins.instrument === "hibrida")) { ins.config.mikingLevel = ins.config.mikingLevel || "estandar"; ins.config.capture = t?.defaultCapture || "bateria_estandar"; }
      if (roleValue === "guitarra" && ins.instrument === "electrica") { ins.config.pickup = ins.config.pickup || "pasivo"; }
      if (roleValue === "bajo" && ins.instrument === "electrico") { ins.config.pickup = ins.config.pickup || "pasivo"; }
    });
  }

  function onInstrumentTypeChange(mid: string, iid: string, typeValue: string) {
    update((d) => {
      const m = d.lineup.find((x) => x.id === mid);
      const ins = m?.instruments.find((i) => i.id === iid);
      if (!ins) return;
      const def = INSTRUMENT_CATALOG.find((x) => x.role === ins.role) || getInstrumentDef(ins.role);
      const t = def?.types.find((x) => x.value === typeValue) || def?.types[0];
      ins.instrument = typeValue;
      ins.config = { ...(ins.config || {}) };
      if (t?.defaultCapture) ins.config.capture = t.defaultCapture;
      if (t?.defaultConfig) {
        for (const [k, v] of Object.entries(t.defaultConfig)) {
          if (k === "capture") continue;
          // set defaults when switching type (safe to override type-specific hints)
          if (k === "mikingLevel" || k === "triggers" || k === "pickup" || ins.config[k] === undefined) ins.config[k] = v as any;
        }
      }
      // electronic drum kit handled as DI/stereo module
      if (ins.role === "bateria" && typeValue === "electronica") {
        ins.config.capture = "teclado_stereo";
      }
      if (ins.role === "bateria" && (typeValue === "acustica" || typeValue === "hibrida")) {
        ins.config.capture = t?.defaultCapture || "bateria_estandar";
        if (!ins.config.mikingLevel) ins.config.mikingLevel = "estandar";
      }
      if (ins.role === "guitarra" && typeValue === "electrica") ins.config.pickup = ins.config.pickup || "pasivo";
      if (ins.role === "bajo" && typeValue === "electrico") ins.config.pickup = ins.config.pickup || "pasivo";
    });
  }

  return (
    <section className="animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="section-title">Lineup <span className="text-neon-cyan">//</span> Formación</h2>
          <p className="section-sub">Modelo: <span className="text-neon-magenta">músico → N instrumentos → N canales</span>. Define la <span className="text-neon-cyan">captura</span> por instrumento y el motor genera los canales (mic/DI, +48V, atril) según la escala.</p>
        </div>
        <button className="btn-neon" onClick={addMusician}><Plus size={15} /> Agregar músico</button>
      </div>

      <div className="card-cyber card-glow mt-6 p-5">
        <p className="field-label mb-3">Cargar configuración prearmada (paso 2)</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select className="field-input sm:max-w-md" value={presetId} onChange={(e) => setPresetId(e.target.value)}>
            {PRESETS.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.description}</option>)}
          </select>
          <button className="btn-neon btn-neon-cyan" onClick={() => applyPreset(presetId)}>Cargar preset</button>
        </div>
        <p className="mt-2 font-mono text-xs text-text-dim">El preset precarga lineup, stage plot, input list, monitores y backline. Luego puedes editar todo. Escala actual: <span className="text-neon-magenta">{tier}</span>.</p>
      </div>

      <div className="mt-6 space-y-4">
        {rider.lineup.length === 0 && <div className="card-cyber p-8 text-center font-mono text-text-dim">No hay integrantes aún. Agrega uno o carga un preset.</div>}

        {rider.lineup.length > 0 && (
          <div className="card-cyber p-4">
            <p className="field-label mb-2">Árbol de señal (músico → instrumentos → canales)</p>
            <div className="space-y-2 font-mono text-[11px]">
              {rider.lineup.map((m) => {
                const musChannels = rider.inputList.filter((c) => c.musicianId === m.id);
                return (
                  <div key={m.id} className="border-l border-neon-magenta/40 pl-3">
                    <div className="text-neon-magenta">{m.name || '(Músico)'} <span className="text-text-dim">({m.instruments.length} inst. · {musChannels.length} ch)</span></div>
                    <div className="mt-1 space-y-1 pl-3">
                      {m.instruments.map((ins) => {
                        const chs = rider.inputList.filter((c) => c.instrumentId === ins.id).slice().sort((a,b)=>Number(a.channel)-Number(b.channel));
                        const cap = String((ins.config as any)?.capture || defaultCaptureForRole(ins.role, ins.instrument, (ins.config||{}) as any));
                        return (
                          <div key={ins.id} className="border-l border-neon-cyan/30 pl-3">
                            <div className="text-neon-cyan">{ins.role} <span className="text-text-dim">[{cap}] → {chs.length} canal(es)</span></div>
                            {chs.length > 0 ? (
                              <div className="pl-3 text-text-dim">
                                {chs.map((c) => <div key={c.id}>#{c.channel} {c.source} <span className="text-text-dim/70">({c.lineType || 'mic'}{c.phantom ? ', +48V' : ''})</span></div>)}
                              </div>
                            ) : <div className="pl-3 text-neon-amber/80">(sin canales — sincroniza input list)</div>}
                          </div>
                        );
                      })}
                      {m.instruments.length === 0 && <div className="text-text-dim">(sin instrumentos)</div>}
                    </div>
                  </div>
                );
              })}
              {(() => {
                const knownMus = new Set(rider.lineup.map((m)=>m.id));
                const orphans = rider.inputList.filter((c) => !c.musicianId || !knownMus.has(c.musicianId));
                if (orphans.length === 0) return null;
                return (
                  <div className="border-l border-neon-amber/40 pl-3">
                    <div className="text-neon-amber">Canales sin músico asignado <span className="text-text-dim">({orphans.length})</span></div>
                    <div className="pl-3 text-text-dim">{orphans.slice().sort((a,b)=>Number(a.channel)-Number(b.channel)).map((c)=><div key={c.id}>#{c.channel} {c.source}</div>)}</div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {rider.lineup.map((m, idx) => (
          <div key={m.id} className="card-cyber card-glow p-5">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-neon-magenta">#{idx + 1}</span>
                <input className="field-input max-w-sm" placeholder="Nombre del integrante" value={m.name} onChange={(e) => setMusician(m.id, e.target.value)} />
              </div>
              <div className="flex gap-2">
                <button className="btn-neon btn-neon-cyan btn-sm" onClick={() => addInstrument(m.id)}><Plus size={13} /> Instrumento</button>
                <button className="btn-neon btn-neon-amber btn-sm" onClick={() => removeMusician(m.id)}><Trash2 size={13} /> Quitar</button>
              </div>
            </div>
            <div className="space-y-3">
              {m.instruments.map((ins) => {
                const fam = normalizeRole(ins.role);
                const options = CAPTURE_OPTIONS[fam] || CAPTURE_OPTIONS.generico;
                const capture = String(ins.config?.capture || defaultCaptureForRole(ins.role, ins.instrument, (ins.config||{}) as any));
                const chCount = expandInstrumentToChannels(m, { ...ins, config: { ...(ins.config||{}), capture } } as any, tier).length;
                const suggestions = (MIC_SUGGESTIONS[fam] && (MIC_SUGGESTIONS[fam] as any)[tier]) ? (MIC_SUGGESTIONS[fam] as any)[tier] as string[] : [];
                const ampSugg = (fam === 'guitarra_electrica' ? AMP_SUGGESTIONS.guitarra[tier] : fam === 'bajo' ? AMP_SUGGESTIONS.bajo[tier] : (fam === 'teclado' ? AMP_SUGGESTIONS.teclado_acustica[tier] : null));
                const resolved = resolveInstrumentSelection(ins.role, ins.instrument);
                const roleValue = resolved.def ? resolved.def.role : (INSTRUMENT_CATALOG.find(d=>d.role===ins.role)?.role || (ins.role ? 'otro' : 'guitarra'));
                const typeOptions = getTypesForRole(roleValue === 'otro' ? '' : roleValue);
                const typeValue = resolved.typeDef ? resolved.typeDef.value : (typeOptions.find(t=>t.value===ins.instrument)?.value || (roleValue==='otro' ? 'custom' : (typeOptions[0]?.value || 'standard')));
                return (
                  <div key={ins.id} className="grid gap-3 border border-[#2a2a4a] bg-black/20 p-3 md:grid-cols-[1fr_1fr_1fr_auto]">
                    <div>
                      <label className="field-label">Instrumento</label>
                      <select className="field-input" value={roleValue} onChange={(e) => onInstrumentRoleChange(m.id, ins.id, e.target.value)}>
                        {INSTRUMENT_CATALOG.map((d) => <option key={d.role} value={d.role}>{d.label}</option>)}
                        {roleValue === 'otro' && !INSTRUMENT_CATALOG.find(d=>d.role==='otro') ? <option value="otro">Otro</option> : null}
                      </select>
                    </div>
                    <div>
                      <label className="field-label">{roleValue === 'otro' ? 'Nombre / tipo (libre)' : 'Tipo / modelo'}</label>
                      {roleValue === 'otro' ? (
                        <input className="field-input" placeholder="Ej: charango, cuatro, theremin..." value={(ins.role === 'otro' ? (ins.instrument === 'custom' ? '' : ins.instrument) : ins.role)} onChange={(e) => {
                          const v = e.target.value;
                          // store as custom role name while keeping role selector on "otro"
                          setInst(m.id, ins.id, { role: 'otro', instrument: v || 'custom' });
                        }} />
                      ) : (
                        <select className="field-input" value={typeValue} onChange={(e) => onInstrumentTypeChange(m.id, ins.id, e.target.value)}>
                          {typeOptions.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                          {(!typeOptions.find(t=>t.value===ins.instrument) && ins.instrument) ? <option value={ins.instrument}>{ins.instrument} (actual)</option> : null}
                        </select>
                      )}
                    </div>
                    <div>
                      <label className="field-label">Captura / salida</label>
                      <select className="field-input" value={capture} onChange={(e) => setInstConfig(m.id, ins.id, { capture: e.target.value })}>
                        {options.map((o) => <option key={o.id} value={o.id}>{o.label} ({o.channels}ch)</option>)}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button className="btn-neon btn-neon-amber btn-sm" onClick={() => removeInstrument(m.id, ins.id)}><Trash2 size={13} /></button>
                    </div>
                    <div className="md:col-span-4 grid gap-3 md:grid-cols-3">
                      <div>
                        <label className="field-label">Pickup / fuente (si aplica)</label>
                        <select className="field-input" value={String(ins.config?.pickup || '')} onChange={(e) => setInstConfig(m.id, ins.id, { pickup: e.target.value })}>
                          <option value="">(no especificado)</option>
                          <option value="pasivo">Pasivo (requiere DI activa)</option>
                          <option value="activo">Activo</option>
                          <option value="piezo">Piezo</option>
                          <option value="mic_interno">Mic interno</option>
                        </select>
                      </div>
                      <div>
                        <label className="field-label">Notas / config</label>
                        <input className="field-input" placeholder="ej: amp propio, 88 teclas, pedales..." value={configNote(ins)} onChange={(e) => setInstConfig(m.id, ins.id, { note: e.target.value })} />
                      </div>
                      <div className="font-mono text-[10px] text-text-dim flex flex-col justify-end">
                        <span className="text-neon-cyan">Generará {chCount} canal(es)</span>
                        {suggestions.length > 0 && <span>Sugerido ({tier}): {suggestions[0]}</span>}
                        {ampSugg && <span>Amp ref: {ampSugg[0]}</span>}
                        {configDetails(ins) && <span className="truncate" title={configDetails(ins)}>config: {configDetails(ins)}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
              {m.instruments.length === 0 && <p className="font-mono text-xs text-text-dim">Sin instrumentos. Agrega uno.</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function configNote(ins: Instrument): string {
  const c = ins.config || {};
  return typeof c.note === "string" ? c.note : "";
}
function configDetails(ins: Instrument): string {
  const c = ins.config || {};
  const parts: string[] = [];
  for (const [k, v] of Object.entries(c)) {
    if (k === "note" || v === undefined || v === "" || v === false) continue;
    if (Array.isArray(v)) parts.push(`${k}: ${v.join(", ")}`);
    else if (v === true) parts.push(k);
    else parts.push(`${k}: ${v}`);
  }
  return parts.join(" · ");
}
function configSummary(ins: Instrument): string {
  const note = configNote(ins);
  const details = configDetails(ins);
  return [note, details].filter(Boolean).join(" · ");
}

/* ---------------- STAGE PLOT ---------------- */
function StageTab({ rider, update }: { rider: Rider; update: (m: (d: Rider) => void) => void }) {
  const [drag, setDrag] = useState<{ id: string; ox: number; oy: number; sx: number; sy: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  function addItem(type: string) {
    const label = (STAGE_ICONS[type]?.label || type).toUpperCase().slice(0, 8);
    update((d) => { d.stagePlot.items.push({ id: uid("st"), type, x: 100 + Math.random() * 200, y: 100 + Math.random() * 150, rotation: 0, label, scaleX: 1, scaleY: 1 }); });
  }
  function removeItem(id: string) { update((d) => { d.stagePlot.items = d.stagePlot.items.filter((i) => i.id !== id); }); }
  function setItem(id: string, patch: Partial<StageItem>) { update((d) => { const it = d.stagePlot.items.find((i) => i.id === id); if (it) Object.assign(it, patch); }); }

  function onPointerDown(e: React.PointerEvent, id: string) {
    const it = rider.stagePlot.items.find((i) => i.id === id);
    if (!it) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ id, ox: it.x, oy: it.y, sx: e.clientX, sy: e.clientY });
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    setItem(drag.id, { x: Math.max(0, Math.min(rider.stagePlot.width - 40, drag.ox + dx)), y: Math.max(0, Math.min(rider.stagePlot.height - 40, drag.oy + dy)) });
  }
  function onPointerUp() { setDrag(null); }

  return (
    <section className="animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="section-title">Stage Plot <span className="text-neon-cyan">//</span> Escenario</h2>
          <p className="section-sub">Arrastra los elementos sobre el escenario. Agrega instrumentos desde la paleta.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="field-label mb-0">Preset</label>
          <select className="field-input w-40" value={rider.stagePlot.preset} onChange={(e) => update((d) => { d.stagePlot.preset = e.target.value; })}>
            {['club','teatro','festival','sala-ensayo','outdoor'].map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_280px]">
        <div className="card-cyber card-glow p-4 overflow-auto">
          <div className="mb-2 flex items-center justify-between font-mono text-xs text-text-dim">
            <span>ESCENARIO — {rider.stagePlot.width} x {rider.stagePlot.height} — {rider.stagePlot.preset.toUpperCase()}</span>
            <span className="text-neon-magenta">FRENTE DE ESCENARIO ↓</span>
          </div>
          <div
            ref={canvasRef}
            className="relative mx-auto border border-neon-cyan/40 bg-[#07070c] print:bg-white print:border-gray-400"
            style={{ width: rider.stagePlot.width, height: rider.stagePlot.height, maxWidth: "100%", backgroundImage: "linear-gradient(rgba(0,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,255,0.04) 1px, transparent 1px)", backgroundSize: "40px 40px" }}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
          >
            <div className="absolute bottom-0 left-0 right-0 border-t-2 border-neon-magenta/60 py-1 text-center font-mono text-[10px] tracking-[0.3em] text-neon-magenta/70">▼ PÚBLICO / FOH ▼</div>
            {rider.stagePlot.items.map((it) => (
              <div key={it.id}
                className="absolute cursor-grab select-none active:cursor-grabbing"
                style={{ left: it.x, top: it.y, transform: `rotate(${it.rotation || 0}deg) scale(${it.scaleX || 1})`, transformOrigin: 'center center' }}
                onPointerDown={(e) => onPointerDown(e, it.id)}
              >
                <div className="flex flex-col items-center">
                  <StageIcon type={it.type} size={52} />
                  <span className="mt-1 max-w-[90px] truncate bg-black/70 px-1 font-mono text-[9px] tracking-wider text-neon-cyan">{it.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card-cyber p-4">
            <p className="field-label mb-3">Agregar elemento</p>
            <div className="grid grid-cols-3 gap-2">
              {STAGE_ITEM_TYPES.map((t) => (
                <button key={t} className="flex flex-col items-center gap-1 border border-[#2a2a4a] bg-black/30 p-2 hover:border-neon-cyan/60" onClick={() => addItem(t)} title={STAGE_ICONS[t].label}>
                  <StageIcon type={t} size={34} />
                  <span className="text-[9px] font-mono text-text-dim leading-tight text-center">{STAGE_ICONS[t].label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card-cyber p-4">
            <p className="field-label mb-3">Elementos en escena ({rider.stagePlot.items.length})</p>
            <div className="max-h-[28rem] space-y-2 overflow-auto pr-1">
              {rider.stagePlot.items.map((it) => (
                <div key={it.id} className="border border-[#2a2a4a] bg-black/20 p-2">
                  <div className="flex items-center gap-2">
                    <StageIcon type={it.type} size={24} />
                    <input className="field-input !py-1 text-xs" value={it.label} onChange={(e) => setItem(it.id, { label: e.target.value })} />
                    <button className="text-neon-amber hover:text-white" onClick={() => removeItem(it.id)} title="Quitar"><Trash2 size={14} /></button>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    <label className="font-mono text-[10px] text-text-dim">Rot
                      <input className="field-input !py-1 text-xs" type="number" value={it.rotation} onChange={(e)=>setItem(it.id,{rotation:Number(e.target.value)})} />
                    </label>
                    <label className="font-mono text-[10px] text-text-dim">Escala
                      <input className="field-input !py-1 text-xs" type="number" step="0.1" min="0.4" max="2.5" value={it.scaleX} onChange={(e)=>{const v=Number(e.target.value)||1; setItem(it.id,{scaleX:v, scaleY:v});}} />
                    </label>
                    <div className="flex items-end">
                      <button className="btn-neon btn-sm w-full" onClick={()=>update((d)=>{ const src=d.stagePlot.items.find(x=>x.id===it.id); if(src) d.stagePlot.items.push({...src, id:uid('st'), x:src.x+20, y:src.y+20, label:src.label+'2'}); })}>Duplicar</button>
                    </div>
                  </div>
                </div>
              ))}
              {rider.stagePlot.items.length === 0 && <p className="font-mono text-xs text-text-dim">Sin elementos.</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- INPUT LIST ---------------- */
function defaultCaptureForRole(role: string, instrument: string, config: Record<string, any>): string {
  const fam = normalizeRole(role);
  const inst = (instrument||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if (config.capture) return String(config.capture);
  const src = String(config.source||'').toLowerCase();
  // electronic/hybrid drums
  if (fam === 'bateria' && inst.includes('electron')) return 'teclado_stereo';
  if (fam === 'bateria') { const lvl = String(config.mikingLevel||'estandar').toLowerCase(); if (lvl.includes('min')) return 'bateria_minimo'; if (lvl.includes('comp')||lvl.includes('full')) return 'bateria_completo'; return 'bateria_estandar'; }
  if (fam === 'bajo') { if (src.includes('amp') && src.includes('di')) return 'amp_and_di'; if (src.includes('amp')) return 'amp_mic_mono'; return 'di_mono'; }
  if (fam === 'guitarra_electrica') { if (inst.includes('acust') || inst.includes('electroac') || inst.includes('clasica') || inst.includes('nylon')) { if (src.includes('mic') && src.includes('di')) return 'di_y_mic'; if (src.includes('mic')) return 'mic_condensador'; if (src.includes('xlr')||src.includes('direct')) return 'xrl_directo'; return 'di_y_mic'; } if (src.includes('di') && src.includes('amp')) return 'amp_and_di'; if (src.includes('di')) return 'di_mono'; return 'amp_mic_mono'; }
  if (fam === 'guitarra_acustica') { if (src.includes('mic') && src.includes('di')) return 'di_y_mic'; if (src.includes('mic')) return 'mic_condensador'; if (src.includes('xlr')||src.includes('direct')) return 'xrl_directo'; return 'di_activa'; }
  if (fam === 'cuerdas') { if (inst.includes('pickup') || inst.includes('electr') || inst.includes('di')) return 'di_activa'; return 'mic_condensador'; }
  if (fam === 'teclado') { if (inst.includes('piano') && inst.includes('acust')) return 'mic_condensador'; const outs=String(config.outputs||'').toLowerCase(); if (outs.includes('mono')||config.stereo===false) return 'teclado_mono'; if (outs.includes('multi')) return 'teclado_multi'; return 'teclado_stereo'; }
  if (fam === 'dj') return (inst.includes('sampler') ? 'dj_mono' : 'dj_stereo');
  if (fam === 'percusion') { if (inst.includes('conga') || inst.includes('timbal') || inst.includes('set')) return 'perc_stereo'; return 'perc_mono'; }
  if (fam === 'voz') return 'voz_mic';
  if (fam === 'vientos') return 'voz_mic';
  return 'generico';
}

function InputsTab({ rider, update }: { rider: Rider; update: (m: (d: Rider) => void) => void }) {
  function addRow() {
    update((d) => {
      const ch = d.inputList.length ? Math.max(...d.inputList.map((i) => Number(i.channel) || 0)) + 1 : 1;
      d.inputList.push({ id: uid("in"), channel: ch, source: "", mic: "", provider: "venue", position: "", notes: "", musicianId: "", instrumentId: "", phantom: false, stand: "a_definir", diType: "ninguna", lineType: "mic", channelKind: "other", origin: "manual", customEdited: true, locked: false });
    });
  }
  function removeRow(id: string) { update((d) => { d.inputList = d.inputList.filter((i) => i.id !== id); }); }
  function setRow(id: string, patch: Partial<InputChannel>) { update((d) => { const r = d.inputList.find((i) => i.id === id); if (r) { Object.assign(r, patch); r.customEdited = true; r.locked = true; } }); }

  function generateFromLineup(mode: 'sync' | 'replace') {
    const tier = (rider.meta?.venueTier || 'club') as VenueTier;
    if (mode === 'replace') {
      if (!confirm('¿Regenerar toda la input list desde el lineup? Esto reemplazará los canales actuales (las ediciones manuales se perderán).')) return;
    }
    update((d) => {
      const venueTier = (d.meta?.venueTier || tier) as VenueTier;
      if (mode === 'replace') d.inputList = [];
      const existingByKey = new Map<string, InputChannel>();
      for (const row of d.inputList) {
        const k = row.sourceKey || `${row.musicianId}:${row.instrumentId}:${row.source}`;
        if (!existingByKey.has(k)) existingByKey.set(k, row);
      }
      const used = new Set<string>();
      const toRemove = new Set<string>();
      let added = 0; let updatedCount = 0;

      function norm(s: string) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
      function drumKey(s: string): string {
        const t = norm(s);
        if (!t) return '';
        if (t.includes('kick in') || t.includes('bombo in') || t.includes('bombo interno')) return 'kickin';
        if (t.includes('kick') || t.includes('bombo')) return 'kick';
        if (t.includes('snare bottom') || t.includes('caja abajo') || t.includes('snare bot')) return 'snarebot';
        if (t.includes('snare') || t.includes('caja') || t.includes('redobl') || t.includes('tarola')) return 'snare';
        if (t.includes('hi-hat') || t.includes('hihat') || /\bhh\b/.test(t) || t.includes('charles')) return 'hh';
        if (t.includes('tom 1') || t.includes('tom alto') || t.includes('tom high') || t.includes('high tom')) return 't1';
        if (t.includes('tom 2') || t.includes('tom piso') || t.includes('tom floor') || t.includes('floor tom') || t.includes('tom bajo')) return 't2';
        if (t.includes('tom')) return 'tom';
        if (t.includes('oh l') || t.includes('overhead l') || (t.includes('overhead') && /\bl\b/.test(t))) return 'ohl';
        if (t.includes('oh r') || t.includes('overhead r') || (t.includes('overhead') && /\br\b/.test(t))) return 'ohr';
        if (t.includes('overhead') || /\boh\b/.test(t)) return 'oh';
        if (t.includes('ride')) return 'ride';
        if (t.includes('trigger')) return 'trig';
        if (t.includes('room') || t.includes('ambien')) return 'room';
        return '';
      }
      function elementKey(def: any): string {
        const sk = norm(String(def.sourceKey || ''));
        const ds = norm(String(def.source || ''));
        const pos = norm(String(def.position || ''));
        const kind = norm(String(def.channelKind || ''));
        // drums/percussion (prefer sourceKey hints, then source/position)
        const dk = drumKey(sk) || drumKey(ds) || drumKey(pos);
        if (dk) return 'dr:' + dk;
        // DI / amp
        const wantsDI = def.lineType === 'di' || /\bdi\b/.test(ds) || ds.includes('directo') || ds.includes('direct');
        const wantsAmp = /\bamp\b/.test(ds) || (ds.includes('mic') && (ds.includes('guit') || ds.includes('bajo') || ds.includes('amp')));
        const wantsL = /\bl\b/.test(ds) || ds.endsWith(' l') || ds.includes('(l)') || ds.includes('izq') || ds.includes('left');
        const wantsR = /\br\b/.test(ds) || ds.endsWith(' r') || ds.includes('(r)') || ds.includes('der') || ds.includes('right');
        if (wantsDI && wantsL) return 'di:l';
        if (wantsDI && wantsR) return 'di:r';
        if (wantsAmp && wantsL) return 'amp:l';
        if (wantsAmp && wantsR) return 'amp:r';
        if (wantsDI) return 'di';
        if (wantsAmp) return 'amp';
        if (kind === 'vocal' || ds.includes('voz') || ds.includes('vocal') || ds.includes('coros')) return 'voz';
        if (wantsL) return 'l';
        if (wantsR) return 'r';
        return norm(String(def.sourceKey || def.source || '')).slice(-40);
      }
      function rowElementKey(r: InputChannel): string {
        return elementKey({ sourceKey: r.sourceKey, source: r.source, position: r.position, channelKind: r.channelKind, lineType: r.lineType });
      }
      function sameMusician(row: InputChannel, mId: string, insId: string): boolean {
        if (row.instrumentId && row.instrumentId === insId) return true;
        if (row.musicianId && row.musicianId === mId) return true;
        return false;
      }

      function findLegacyMatch(def: any, mId: string, insId: string): InputChannel | undefined {
        // match legacy/old rows by element for same instrument or same musician
        let candidates = d.inputList.filter((r) => !used.has(r.id) && sameMusician(r, mId, insId));
        // prefer rows without sourceKey (legacy) but also allow old-format rows whose sourceKey doesn't match
        candidates = candidates.filter((r) => r.sourceKey !== def.sourceKey);
        if (candidates.length === 0) return undefined;
        const defKey = elementKey(def);

        // 1) exact element match on same instrumentId
        let best = candidates.find((r) => r.instrumentId === insId && rowElementKey(r) === defKey && defKey !== '');
        // 2) exact element match on same musician (instrumentId may be stale/missing)
        if (!best) best = candidates.find((r) => rowElementKey(r) === defKey && defKey !== '' && (r.musicianId === mId || !r.musicianId));
        // 3) looser heuristics, same instrumentId first
        if (!best) {
          const ds = norm(def.source || '');
          const wantsDI = def.lineType === 'di' || /\bdi\b/.test(ds) || ds.includes('directo');
          const wantsAmp = /\bamp\b/.test(ds);
          const wantsL = /\bl\b/.test(ds) || ds.endsWith(' l') || ds.includes('izq') || ds.includes('left');
          const wantsR = /\br\b/.test(ds) || ds.endsWith(' r') || ds.includes('der') || ds.includes('right');
          const score = (r: InputChannel): number => {
            const rs = norm(r.source || '');
            const rp = norm(r.position || '');
            let s = 0;
            if (r.instrumentId === insId) s += 3;
            else if (r.musicianId === mId) s += 1;
            else return -1;
            if (defKey.startsWith('dr:')) {
              const rk = drumKey(rs) || drumKey(rp) || drumKey(norm(r.sourceKey||''));
              if (rk === defKey.slice(3)) s += 5;
              else return -1;
            } else {
              const rk = rowElementKey(r);
              if (rk === defKey && defKey) s += 5;
              if (wantsDI && (r.lineType === 'di' || rs.includes('di') || rs.includes('direct'))) s += 2;
              if (wantsAmp && (rs.includes('amp') || (rs.includes('mic') && !rs.includes('di')))) s += 2;
              if (wantsL && (rs.endsWith(' l') || rs.includes(' l ') || rs.includes('izq') || rs.includes('left'))) s += 2;
              if (wantsR && (rs.endsWith(' r') || rs.includes(' r ') || rs.includes('der') || rs.includes('right'))) s += 2;
              if ((wantsL || wantsR) && !(/\bl\b/.test(rs) || /\br\b/.test(rs) || rs.includes('izq') || rs.includes('der'))) s -= 1;
              if (!rk && !wantsDI && !wantsAmp && !wantsL && !wantsR) s -= 2;
            }
            if (!r.sourceKey) s += 1; // prefer consuming legacy unlabeled rows
            return s;
          };
          let bestScore = 0;
          for (const r of candidates) {
            const sc = score(r);
            if (sc > bestScore) { bestScore = sc; best = r; }
          }
        }
        // 4) single-row instrument fallback
        if (!best) {
          const sameInst = candidates.filter((r) => r.instrumentId === insId);
          if (sameInst.length === 1 && d.inputList.filter((r)=>r.instrumentId===insId).length <= 2) best = sameInst[0];
        }
        return best;
      }

      for (const m of d.lineup) {
        for (const ins of m.instruments) {
          // ensure capture default
          if (!ins.config) ins.config = {};
          if (!ins.config.capture) ins.config.capture = defaultCaptureForRole(ins.role, ins.instrument, ins.config as Record<string,any>) as any;
          const defs = expandInstrumentToChannels(m, ins, venueTier);
          for (const def of defs) {
            const key = def.sourceKey;
            let ex = existingByKey.get(key);
            if (!ex) {
              // legacy match (v1 rows without sourceKey)
              ex = findLegacyMatch(def, m.id, ins.id);
              if (ex) {
                // attach key so next sync is stable
                ex.sourceKey = key;
                existingByKey.set(key, ex);
              }
            }
            if (ex) {
              used.add(ex.id);
              // If the matched row is user-locked/edited but there's an unlocked duplicate for the same slot,
              // keep the locked row's user content but still clean up obvious legacy dupes.
              if (!ex.customEdited && !ex.locked) {
                Object.assign(ex, { source: def.source, mic: def.mic, provider: ex.provider || def.provider, position: def.position, notes: ex.notes || def.notes, phantom: def.phantom, stand: def.stand, diType: def.diType, lineType: def.lineType, channelKind: def.channelKind, capture: def.capture, orderHint: def.orderHint, musicianId: m.id, instrumentId: ins.id, sourceKey: key, origin: ex.origin || 'generated' });
                updatedCount++;
              } else {
                // keep user edits but ensure linkage/sourceKey
                ex.musicianId = ex.musicianId || m.id;
                ex.instrumentId = ex.instrumentId || ins.id;
                ex.sourceKey = ex.sourceKey || key;
                // if it's an old-name row (pre element-first format) and not truly custom textually beyond lock, we still keep it locked.
              }
              // cleanup duplicates for the same musician+element (legacy/no-sourceKey or stale duplicate rows)
              const defKey = elementKey(def);
              for (const dup of d.inputList) {
                if (dup.id === ex.id || used.has(dup.id) || toRemove.has(dup.id)) continue;
                if (dup.locked || dup.customEdited) continue;
                if (!sameMusician(dup, m.id, ins.id)) continue;
                const dk = rowElementKey(dup);
                if (dk && defKey && dk === defKey) {
                  // remove legacy/stale duplicate (prefer keeping row that has matching sourceKey or the one we just updated)
                  if (!dup.sourceKey || dup.sourceKey !== key) toRemove.add(dup.id);
                }
              }
            } else {
              const chNum = d.inputList.length ? Math.max(...d.inputList.map((i) => Number(i.channel) || 0)) + 1 : 1 + added;
              const row: InputChannel = { id: uid('in'), channel: chNum, source: def.source, mic: def.mic, provider: def.provider, position: def.position, notes: def.notes, musicianId: m.id, instrumentId: ins.id, phantom: def.phantom, stand: def.stand, diType: def.diType, lineType: def.lineType, channelKind: def.channelKind, sourceKey: key, capture: def.capture, orderHint: def.orderHint, locked: false, customEdited: false, origin: 'generated' };
              d.inputList.push(row);
              existingByKey.set(key, row);
              used.add(row.id);
              added++;
            }
          }
        }
      }
      // remove legacy duplicates marked during sync
      if (toRemove.size > 0) d.inputList = d.inputList.filter((r) => !toRemove.has(r.id));

      // global dedupe pass: same musician + same element key => keep best row
      const dropIds = new Set<string>();
      function scoreRow(r: InputChannel): number {
        let s = 0;
        if (r.locked || r.customEdited) s += 100; // never drop user-edited rows in favor of auto
        if (r.sourceKey) s += 10;
        if (r.instrumentId) s += 2;
        if (r.musicianId) s += 1;
        if (r.origin === 'generated') s += 1;
        return s;
      }
      function dedupeBy(keyFn: (r: InputChannel) => string) {
        const bestBySlot = new Map<string, InputChannel>();
        for (const r of d.inputList) {
          if (dropIds.has(r.id)) continue;
          const k = keyFn(r);
          if (!k) continue;
          const prev = bestBySlot.get(k);
          if (!prev) { bestBySlot.set(k, r); continue; }
          if ((prev.locked || prev.customEdited) && (r.locked || r.customEdited)) continue;
          const prevS = scoreRow(prev); const curS = scoreRow(r);
          const better = curS > prevS ? r : prev;
          const worse = better === r ? prev : r;
          if (!(worse.locked || worse.customEdited)) {
            dropIds.add(worse.id);
            bestBySlot.set(k, better);
          }
        }
      }
      dedupeBy((r) => {
        const slotMus = r.musicianId || '';
        const slotKey = rowElementKey(r);
        return (slotMus && slotKey) ? `${slotMus}::${slotKey}` : '';
      });
      // fallback when musicianId missing but instrumentId present
      dedupeBy((r) => {
        const slotIns = r.instrumentId || '';
        const slotKey = rowElementKey(r);
        return (slotIns && slotKey) ? `ins::${slotIns}::${slotKey}` : '';
      });
      if (dropIds.size > 0) d.inputList = d.inputList.filter((r) => !dropIds.has(r.id));

      // mark orphans (not matching any current instrument) but don't delete
      const validInstIds = new Set(d.lineup.flatMap((m) => m.instruments.map((i) => i.id)));
      for (const row of d.inputList) {
        if (row.instrumentId && !validInstIds.has(row.instrumentId)) {
          row.notes = row.notes?.includes('[huérfano]') ? row.notes : `${row.notes ? row.notes + ' ' : ''}[huérfano: instrumento ya no existe]`;
        }
      }
      d.inputList = renumberChannels(d.inputList, d);
      (d as any).__lastSync = { added, updatedCount };
    });
  }

  function renumber() {
    update((d) => { d.inputList = renumberChannels(d.inputList, d); });
  }

  function applyVenueTierToInputs() {
    const tier = (rider.meta?.venueTier || 'club') as VenueTier;
    if (!confirm(`Aplicar escala "${tier}" a los canales NO bloqueados (regenera sugerencias de mic/phantom/stand y miking de batería según escala)? Las filas bloqueadas/editadas no se tocan.`)) return;
    update((d) => {
      const venueTier = (d.meta?.venueTier || tier) as VenueTier;
      for (const m of d.lineup) {
        for (const ins of m.instruments) {
          if (!ins.config) ins.config = {};
          if (!ins.config.capture) ins.config.capture = defaultCaptureForRole(ins.role, ins.instrument, ins.config as Record<string, any>) as any;
          // for drums, adjust capture to tier if user hasn't locked drum channels? we keep capture but regenerate values
          const defs = expandInstrumentToChannels(m, ins, venueTier);
          for (const def of defs) {
            const row = d.inputList.find((r) => r.sourceKey === def.sourceKey || (r.instrumentId === ins.id && r.source === def.source));
            if (row && !row.locked && !row.customEdited) {
              row.source = def.source;
              row.mic = def.mic;
              row.phantom = def.phantom;
              row.stand = def.stand;
              row.diType = def.diType;
              row.lineType = def.lineType;
              row.position = def.position;
              row.capture = def.capture;
              row.orderHint = def.orderHint;
              row.sourceKey = def.sourceKey;
            }
          }
        }
      }
      d.inputList = renumberChannels(d.inputList, d);
    });
  }

  function applyMicSuggestion(row: InputChannel, mic: string) {
    if (!mic) return;
    const patch: Partial<InputChannel> = { mic };
    const m = mic.toLowerCase();
    if (/condens|c414|c451|km184|sm81|at2020|at4041|nt5|c1000|e614|p170|beta98h\/c/.test(m)) patch.phantom = true;
    if (/di activa|radial j48|bss ar-133|countryman/.test(m)) { patch.phantom = true; patch.lineType = 'di'; patch.diType = 'activa'; patch.stand = 'ninguno'; }
    if (/di box|di100|di400|prodi|pro48|jdi/.test(m) && row.lineType !== 'line') { patch.lineType = 'di'; if (!/activa/.test(m) && /pasiva|prodi|jdi/.test(m)) { patch.diType = 'pasiva'; } }
    if (/xlr directo|line out|modeler/.test(m)) { patch.lineType = 'line'; patch.diType = 'xrl_directo'; patch.phantom = false; patch.stand = 'ninguno'; }
    setRow(row.id, patch);
  }

  function micSuggestionsForRow(row: InputChannel): string[] {
    const tier = (rider.meta?.venueTier || 'club') as VenueTier;
    // find instrument family
    let fam: any = 'generico';
    if (row.instrumentId) {
      for (const mus of rider.lineup) {
        const ins = mus.instruments.find((i) => i.id === row.instrumentId);
        if (ins) { fam = normalizeRole(ins.role); break; }
      }
    } else {
      fam = normalizeRole(row.source || '');
    }
    // refine for DI/amp/bass cases
    const isDi = row.lineType === 'di' || /\bdi\b/i.test(row.mic) || /\bdi\b/i.test(row.source);
    const isAmp = /amp|cabinet/i.test(row.source);
    if (isDi || fam === 'bajo' || fam === 'teclado' || fam === 'dj') {
      // combine family + DI-oriented suggestions
      const base = (MIC_SUGGESTIONS as any)[fam]?.[tier] || (MIC_SUGGESTIONS as any).generico[tier];
      if (isAmp) return (MIC_SUGGESTIONS as any).guitarra_electrica[tier];
      return base;
    }
    if (isAmp) return (MIC_SUGGESTIONS as any).guitarra_electrica[tier];
    return (MIC_SUGGESTIONS as any)[fam]?.[tier] || (MIC_SUGGESTIONS as any).generico[tier];
  }

  const phantomCount = rider.inputList.filter((r) => r.phantom).length;
  const issues = validateRider(rider);

  return (
    <section className="animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="section-title">Input List <span className="text-neon-cyan">//</span> Canales</h2>
          <p className="section-sub">Lista de canales. Genera desde el lineup (motor de captura) o edita manualmente. Las filas editadas se bloquean para no ser pisadas al sincronizar.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-neon btn-neon-cyan" onClick={() => generateFromLineup('sync')}><ListMusic size={15} /> Sincronizar desde lineup</button>
          <button className="btn-neon btn-neon-amber" onClick={() => generateFromLineup('replace')}>Regenerar todo</button>
          <button className="btn-neon" onClick={applyVenueTierToInputs}>Aplicar escala ({rider.meta?.venueTier || 'club'})</button>
          <button className="btn-neon btn-neon-amber" onClick={renumber}>Renumerar (orden consola)</button>
          <button className="btn-neon" onClick={addRow}><Plus size={15} /> Agregar canal</button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 font-mono text-xs text-text-dim">
        <span>Canales: <span className="text-neon-cyan">{rider.inputList.length}</span></span>
        <span>+48V (phantom): <span className="text-neon-amber">{phantomCount}</span></span>
        <span>Escala: <span className="text-neon-magenta">{rider.meta?.venueTier || 'club'}</span></span>
        {issues.length > 0 && <span className="text-neon-amber">Avisos: {issues.length}</span>}
      </div>

      {issues.length > 0 && (
        <div className="mt-4 border border-neon-amber/40 bg-amber-950/20 p-3">
          <p className="font-heading text-xs uppercase tracking-wider text-neon-amber mb-2">Validaciones / avisos</p>
          <ul className="space-y-1 font-mono text-[10px] text-[#f3d28a]">
            {issues.slice(0, 8).map((iss, i) => <li key={i}>• {iss.message}</li>)}
            {issues.length > 8 && <li>• … y {issues.length - 8} aviso(s) más.</li>}
          </ul>
        </div>
      )}

      <div className="card-cyber card-glow mt-4 overflow-auto p-4">
        <table className="table-cyber min-w-[1150px]">
          <thead>
            <tr>
              <th className="w-14">#</th>
              <th>Fuente</th>
              <th>Mic / DI</th>
              <th className="w-20">+48V</th>
              <th className="w-28">Stand</th>
              <th className="w-28">Proveedor</th>
              <th>Posición</th>
              <th>Notas</th>
              <th className="w-16">Lock</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {rider.inputList.map((row) => (
              <tr key={row.id} className={row.notes?.includes('[huérfano]') ? 'opacity-70' : ''}>
                <td><input className="field-input !py-1 w-14" type="number" value={row.channel} onChange={(e) => setRow(row.id, { channel: Number(e.target.value) })} /></td>
                <td><input className="field-input !py-1" value={row.source} onChange={(e) => setRow(row.id, { source: e.target.value })} placeholder="Fuente" /></td>
                <td>
                  <input className="field-input !py-1" value={row.mic} onChange={(e) => setRow(row.id, { mic: e.target.value })} placeholder="Mic / DI" />
                  <select className="field-input !py-0.5 text-[10px] mt-1 text-text-dim" defaultValue="" onChange={(e) => { if (e.target.value) { applyMicSuggestion(row, e.target.value); e.currentTarget.value = ''; } }}>
                    <option value="">Sugerencia ({rider.meta?.venueTier || 'club'})…</option>
                    {micSuggestionsForRow(row).map((s) => <option key={s} value={s}>{s}</option>)}
                    <option value="__manual__" disabled>— escribir manual (o equivalente profesional) —</option>
                  </select>
                </td>
                <td className="text-center">
                  <input type="checkbox" checked={!!row.phantom} onChange={(e) => setRow(row.id, { phantom: e.target.checked })} title="+48V phantom" />
                </td>
                <td>
                  <select className="field-input !py-1" value={row.stand || 'a_definir'} onChange={(e) => setRow(row.id, { stand: e.target.value as any })}>
                    <option value="a_definir">a definir</option>
                    <option value="boom">boom</option>
                    <option value="recto">recto</option>
                    <option value="corto">corto</option>
                    <option value="boom_alto">boom alto</option>
                    <option value="pinza">pinza/clip</option>
                    <option value="ninguno">ninguno</option>
                  </select>
                </td>
                <td>
                  <select className="field-input !py-1" value={row.provider} onChange={(e) => setRow(row.id, { provider: e.target.value })}>
                    <option value="venue">venue</option>
                    <option value="banda">banda</option>
                    <option value="a definir">a definir</option>
                  </select>
                </td>
                <td><input className="field-input !py-1" value={row.position} onChange={(e) => setRow(row.id, { position: e.target.value })} placeholder="Posición" /></td>
                <td><input className="field-input !py-1" value={row.notes} onChange={(e) => setRow(row.id, { notes: e.target.value })} placeholder="Notas" /></td>
                <td className="text-center">
                  <button className={`hover:text-white ${row.locked ? 'text-neon-amber' : 'text-text-dim'}`} onClick={() => setRow(row.id, { locked: !row.locked, customEdited: !row.locked ? true : row.customEdited })} title={row.locked ? 'Fila bloqueada (no se pisa al sincronizar)' : 'Bloquear fila'}>
                    {row.locked ? <Lock size={14} /> : <Unlock size={14} />}
                  </button>
                </td>
                <td><button className="text-neon-amber hover:text-white" onClick={() => removeRow(row.id)}><Trash2 size={14} /></button></td>
              </tr>
            ))}
            {rider.inputList.length === 0 && (
              <tr><td colSpan={10} className="py-8 text-center font-mono text-text-dim">Sin canales. Sincroniza desde el lineup o agrega manualmente.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 font-mono text-[10px] text-text-dim">Tip: “Sincronizar” agrega/actualiza canales faltantes sin pisar filas bloqueadas/editadas. “Aplicar escala” re-sugiere mic/DI/+48V/atril según la escala (autogestionado/club/festival) sin tocar filas bloqueadas. “Regenerar todo” reemplaza la lista completa. Orden recomendado: batería → percusión → bajo (DI antes que amp) → guitarras → teclas → vientos → DJ → voces. Micrófonos/DI: usar sugerencias o equivalentes profesionales.</p>
    </section>
  );
}

/* ---------------- MONITORS ---------------- */
function MonitorsTab({ rider, update }: { rider: Rider; update: (m: (d: Rider) => void) => void }) {
  function addMon() { update((d) => { d.monitors.push({ id: uid("mon"), name: `Monitor ${d.monitors.length + 1}`, type: "wedge", channels: [], notes: "", mixNumber: d.monitors.length + 1, provider: "venue", stereo: false }); }); }
  function removeMon(id: string) { update((d) => { d.monitors = d.monitors.filter((m) => m.id !== id); d.monitors.forEach((m,i)=>{ m.mixNumber = i+1; }); }); }
  function setMon(id: string, patch: Partial<MonitorMix>) { update((d) => { const m = d.monitors.find((x) => x.id === id); if (m) Object.assign(m, patch); }); }
  function generateFromLineup() {
    update((d) => {
      const existing = new Set(d.monitors.map((mo) => mo.musicianId || mo.name));
      for (const m of d.lineup) {
        const key = m.id || m.name;
        if (existing.has(key)) continue;
        existing.add(key);
        const label = m.name || m.instruments[0]?.role || 'Músico';
        const isVocal = m.instruments.some((ins) => /voz|vocal|cant|lead/i.test(ins.role));
        d.monitors.push({ id: uid('mon'), mixNumber: d.monitors.length + 1, name: `Monitor ${label}`, type: 'wedge', channels: [], notes: isVocal ? 'Voz propia arriba + mezcla general' : 'Mezcla general (según preferencia)', musicianId: m.id, instrumentId: m.instruments[0]?.id, provider: 'venue', stereo: false });
      }
    });
  }

  return (
    <section className="animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="section-title">Monitores <span className="text-neon-cyan">//</span> Envíos</h2>
          <p className="section-sub">Mezclas de monitor / sidefills para cada músico. (Por defecto: 1 mezcla por músico; roles vocales con voz propia arriba.)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-neon btn-neon-cyan" onClick={generateFromLineup}><MonitorSpeaker size={15} /> Generar desde lineup</button>
          <button className="btn-neon" onClick={addMon}><Plus size={15} /> Agregar monitor</button>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {rider.monitors.length === 0 && <div className="card-cyber p-8 text-center font-mono text-text-dim">Sin monitores. Agrega uno.</div>}
        {rider.monitors.map((m, idx) => (
          <div key={m.id} className="card-cyber card-glow grid gap-4 p-5 md:grid-cols-[80px_1fr_140px_120px_1fr_auto]">
            <div>
              <label className="field-label">Mix #</label>
              <input className="field-input" type="number" value={m.mixNumber ?? (idx + 1)} onChange={(e) => setMon(m.id, { mixNumber: Number(e.target.value) })} />
            </div>
            <div>
              <label className="field-label">Nombre / asignación</label>
              <input className="field-input" value={m.name} onChange={(e) => setMon(m.id, { name: e.target.value })} placeholder={`Monitor ${idx + 1}`} />
            </div>
            <div>
              <label className="field-label">Tipo</label>
              <select className="field-input" value={m.type} onChange={(e) => setMon(m.id, { type: e.target.value })}>
                <option value="wedge">wedge</option>
                <option value="iem">IEM</option>
                <option value="sidefill">sidefill</option>
                <option value="otro">otro</option>
              </select>
            </div>
            <div>
              <label className="field-label">Proveedor</label>
              <select className="field-input" value={m.provider || 'venue'} onChange={(e) => setMon(m.id, { provider: e.target.value as any })}>
                <option value="venue">venue</option>
                <option value="banda">banda</option>
                <option value="a_definir">a definir</option>
              </select>
            </div>
            <div>
              <label className="field-label">Mezcla / notas</label>
              <input className="field-input" value={m.notes || ""} onChange={(e) => setMon(m.id, { notes: e.target.value })} placeholder="ej: más voz, poco bajo..." />
            </div>
            <div className="flex items-end">
              <button className="btn-neon btn-neon-amber btn-sm" onClick={() => removeMon(m.id)}><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- BACKLINE ---------------- */
function BacklineTab({ rider, update }: { rider: Rider; update: (m: (d: Rider) => void) => void }) {
  function setText(side: "bandItems" | "venueItems", idx: number, val: string) {
    update((d) => { d.backline[side][idx].text = val; });
  }
  function setCat(side: "bandItems" | "venueItems", idx: number, val: string) {
    update((d) => { d.backline[side][idx].category = val; });
  }
  function addItem(side: "bandItems" | "venueItems") { update((d) => { d.backline[side].push({ id: uid("bl"), text: "", category: "general", source: "manual" }); }); }
  function removeItem(side: "bandItems" | "venueItems", idx: number) { update((d) => { d.backline[side].splice(idx, 1); }); }

  function suggestBackline() {
    update((d) => {
      const tier = d.meta?.venueTier || 'club';
      const existing = new Set([...d.backline.bandItems, ...d.backline.venueItems].map((i) => (i.text || '').toLowerCase().trim()));
      const add = (side: "bandItems"|"venueItems", text: string, category: string) => {
        const k = text.toLowerCase().trim();
        if (!k || existing.has(k)) return;
        existing.add(k);
        d.backline[side].push({ id: uid('bl'), text, category, source: 'auto', provider: side === 'bandItems' ? 'banda' : 'venue' });
      };
      // from input list
      const diCount = d.inputList.filter((ch) => ch.lineType === 'di').length;
      const activeDi = d.inputList.filter((ch) => ch.diType === 'activa').length;
      const micCount = d.inputList.filter((ch) => ch.lineType === 'mic').length;
      const boom = d.inputList.filter((ch) => ch.stand === 'boom' || ch.stand === 'boom_alto').length;
      const corto = d.inputList.filter((ch) => ch.stand === 'corto' || ch.stand === 'pinza').length;
      if (diCount > 0) add('venueItems', `${diCount}x DI box (${activeDi} activas recomendadas) — o eq.`, 'mics');
      if (micCount > 0) add('venueItems', `Micrófonos según input list (${micCount} canales) — o equivalente profesional`, 'mics');
      if (boom > 0) add('venueItems', `${boom}x atriles boom`, 'mics');
      if (corto > 0) add('venueItems', `${corto}x atriles cortos/pinza`, 'mics');
      // from lineup
      for (const m of d.lineup) {
        for (const ins of m.instruments) {
          const fam = normalizeRole(ins.role);
          const cfg = (ins.config || {}) as any;
          const cap = String(cfg.capture || '');
          const needsAmp = cap.includes('amp') || (fam === 'guitarra_electrica' && !cap.includes('di_mono') && !cap.includes('di_stereo')) || (fam === 'bajo' && (cap.includes('amp') || cap === 'amp_mic_mono'));
          if (needsAmp && fam === 'guitarra_electrica') {
            const sugg = AMP_SUGGESTIONS.guitarra[tier as keyof typeof AMP_SUGGESTIONS.guitarra]?.[0] || 'Amp guitarra';
            add('venueItems', `Amp guitarra (${m.name || ins.role}) — ref: ${sugg}`, 'amps');
          }
          if (needsAmp && fam === 'bajo') {
            const sugg = AMP_SUGGESTIONS.bajo[tier as keyof typeof AMP_SUGGESTIONS.bajo]?.[0] || 'Amp bajo';
            add('venueItems', `Amp bajo (${m.name || ins.role}) — ref: ${sugg}`, 'amps');
          }
          if (fam === 'bateria') add('venueItems', 'Batería completa (bombo, cajas/toms, herrajes, atriles platos) — o eq.', 'drums');
          if (fam === 'teclado') { add('bandItems', `Teclado/synth (${m.name || 'teclados'})`, 'instrumentos'); add('venueItems', 'Banqueta + base teclado doble X / mesa (según requerimiento)', 'otros'); }
          if (fam === 'dj') { add('bandItems', `Controladora/laptop DJ (${m.name || 'DJ'})`, 'instrumentos'); add('venueItems', 'Mesa firme para DJ + 2 tomas 220V', 'otros'); }
        }
      }
      // power / monitors
      const monitorCount = d.monitors.length || d.lineup.length || 0;
      if (monitorCount > 0) add('venueItems', `${monitorCount}x monitores (wedges) / líneas de envío`, 'monitoreo');
      add('venueItems', 'Tomacorrientes 220V disponibles en escenario (backline/amps/pedalboards)', 'energia');
    });
  }

  const Block = ({ title, side, color }: { title: string; side: "bandItems" | "venueItems"; color: string }) => (
    <div className="card-cyber card-glow p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className={`font-heading text-lg font-bold uppercase tracking-wider ${color}`}>{title}</h3>
        <button className="btn-neon btn-sm" onClick={() => addItem(side)}><Plus size={13} /> Agregar</button>
      </div>
      <div className="space-y-2">
        {rider.backline[side].length === 0 && <p className="font-mono text-xs text-text-dim">Sin ítems.</p>}
        {rider.backline[side].map((item, idx) => (
          <div key={item.id || idx} className="grid grid-cols-[1fr_150px_auto] gap-2">
            <input className="field-input" value={item.text} onChange={(e) => setText(side, idx, e.target.value)} placeholder="Ej: Amplificador de bajo, atriles..." />
            <select className="field-input" value={item.category || "general"} onChange={(e) => setCat(side, idx, e.target.value)}>
              <option value="general">general</option>
              <option value="instrumentos">instrumentos</option>
              <option value="amps">amps</option>
              <option value="drums">drums</option>
              <option value="mics">mics</option>
              <option value="otros">otros</option>
            </select>
            <button className="btn-neon btn-neon-amber btn-sm" onClick={() => removeItem(side, idx)}><Trash2 size={13} /></button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section className="animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="section-title">Backline <span className="text-neon-cyan">//</span> Equipamiento</h2>
          <p className="section-sub">Qué aporta la banda y qué debe proveer el venue. Puedes autogenerar sugerencias desde el lineup/input list.</p>
        </div>
        <button className="btn-neon btn-neon-cyan" onClick={suggestBackline}><Box size={15} /> Sugerir backline desde rider</button>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Block title="Aporta la banda" side="bandItems" color="text-neon-cyan" />
        <Block title="Aporta el venue" side="venueItems" color="text-neon-amber" />
      </div>
    </section>
  );
}

/* ---------------- PREVIEW ---------------- */
function PreviewTab({ rider }: { rider: Rider }) {
  const a = rider.artist;
  return (
    <section className="animate-fade-up">
      <div className="no-print mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="section-title">Preview <span className="text-neon-cyan">//</span> Rider Técnico</h2>
          <p className="section-sub">Vista previa del documento. Usa imprimir / guardar como PDF del navegador.</p>
        </div>
        <button className="btn-neon btn-neon-solid" onClick={() => window.print()}><Eye size={15} /> Imprimir / PDF</button>
      </div>

      <div className="card-cyber card-glow p-6 sm:p-8 print:border-0 print:p-0 print:shadow-none">
        <div className="border-b border-[#2a2a4a] pb-5 print:border-gray-300">
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs tracking-[0.25em] text-neon-cyan print:text-gray-600">RIDER TÉCNICO</p>
              <h2 className="mt-2 font-heading text-3xl font-bold uppercase tracking-wider text-white print:text-black">{a.name || "(Nombre de la banda)"}</h2>
              {a.description && <p className="mt-2 max-w-3xl text-sm text-[#d0d0dd] print:text-gray-700">{a.description}</p>}
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-text-dim print:text-gray-600">
                {a.contact && <span>Contacto: <span className="text-neon-cyan print:text-black">{a.contact}</span></span>}
                {a.date && <span>Fecha: <span className="text-neon-cyan print:text-black">{a.date}</span></span>}
                {a.version && <span>Versión: <span className="text-neon-cyan print:text-black">{a.version}</span></span>}
                {rider.meta?.venueTier && <span>Escala: <span className="text-neon-cyan print:text-black">{rider.meta.venueTier}</span></span>}
              </div>
            </div>
            {a.logo?.dataUrl && (
              <div className="shrink-0 print:ml-4">
                <img src={a.logo.dataUrl} alt={`Logo ${a.name || 'banda'}`} className={`max-h-24 max-w-[180px] object-contain ${a.logo.invertOnPrint ? 'print-invert' : ''}`} />
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-8">
          <div className="print-avoid-break">
            <BlockPreview title="Lineup / Formación">
              {rider.lineup.length === 0 ? <Empty /> : (
                <div className="grid gap-3 md:grid-cols-2">
                  {rider.lineup.map((m) => (
                    <div key={m.id} className="border border-[#2a2a4a] bg-black/20 p-4 print:border-gray-300 print:bg-white print-avoid-break">
                      <p className="font-heading text-base font-bold uppercase tracking-wide text-neon-magenta print:text-black">{m.name || "Integrante"}</p>
                      <ul className="mt-2 space-y-1">
                        {m.instruments.map((ins) => (
                          <li key={ins.id} className="font-mono text-xs text-[#d0d0dd] print:text-gray-700">
                            <span className="text-neon-cyan print:text-black">{ins.role}</span>
                            {ins.instrument ? <span className="text-text-dim"> — {ins.instrument}</span> : null}
                            {configSummary(ins) ? <span className="text-text-dim"> ({configSummary(ins)})</span> : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </BlockPreview>
          </div>

          <div className="print-avoid-break">
            <BlockPreview title="Stage Plot">
              <p className="mb-3 font-mono text-xs text-text-dim print:text-gray-600">Preset: {rider.stagePlot.preset} · {rider.stagePlot.width}x{rider.stagePlot.height} · {rider.stagePlot.items.length} elementos</p>
              <div className="overflow-auto print:overflow-visible">
                <div className="stage-plot-print-fit" style={{ width: '100%' }}>
                  <div className="relative mx-auto border border-neon-cyan/40 bg-[#07070c] print:border-gray-500 print:bg-white stage-plot-canvas"
                    style={{ width: rider.stagePlot.width, height: rider.stagePlot.height, maxWidth: "100%" }}>
                    <div className="absolute bottom-0 left-0 right-0 border-t-2 border-neon-magenta/60 py-1 text-center font-mono text-[10px] tracking-[0.3em] text-neon-magenta/70 print:text-gray-700 print:border-gray-600">▼ PÚBLICO / FOH ▼</div>
                    {rider.stagePlot.items.map((it) => (
                      <div key={it.id} className="absolute" style={{ left: it.x, top: it.y, transform: `rotate(${it.rotation || 0}deg) scale(${it.scaleX || 1})`, transformOrigin: 'center center' }}>
                        <div className="flex flex-col items-center">
                          <StageIcon type={it.type} size={48} />
                          <span className="mt-1 max-w-[90px] truncate bg-black/70 px-1 font-mono text-[9px] tracking-wider text-neon-cyan print:bg-white print:text-black print:border print:border-gray-400">{it.label}</span>
                        </div>
                      </div>
                    ))}
                    {rider.stagePlot.items.length === 0 && <div className="flex h-full items-center justify-center font-mono text-sm text-text-dim">(sin elementos en el stage plot)</div>}
                  </div>
                </div>
              </div>
            </BlockPreview>
          </div>

          <div className="print-break-before">
            <BlockPreview title="Input List">
              {rider.inputList.length === 0 ? <Empty /> : (
                <div className="overflow-auto">
                  <table className="table-cyber min-w-[700px]">
                    <thead><tr><th>#</th><th>Fuente</th><th>Mic / DI</th><th>+48V</th><th>Stand</th><th>Prov.</th><th>Posición</th><th>Notas</th></tr></thead>
                    <tbody>
                      {rider.inputList.slice().sort((a,b)=>Number(a.channel)-Number(b.channel)).map((r) => (
                        <tr key={r.id} className="print-avoid-break"><td className="font-mono text-neon-magenta print:text-black">{r.channel}</td><td>{r.source}</td><td>{r.mic}</td><td>{r.phantom ? 'Sí' : ''}</td><td>{r.stand && r.stand !== 'a_definir' ? r.stand : ''}</td><td>{r.provider}</td><td>{r.position}</td><td>{r.notes}</td></tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-2 font-mono text-[10px] text-text-dim print:text-gray-600">Total: {rider.inputList.length} canales · {rider.inputList.filter(c=>c.phantom).length} con +48V · Escala: {rider.meta?.venueTier || 'club'}</p>
                </div>
              )}
            </BlockPreview>
          </div>

          <div className="print-avoid-break">
            <BlockPreview title="Monitores">
              {rider.monitors.length === 0 ? <Empty /> : (
                <div className="grid gap-3 md:grid-cols-2">
                  {rider.monitors.map((m, idx) => (
                    <div key={m.id} className="border border-[#2a2a4a] bg-black/20 p-3 print:border-gray-300 print:bg-white print-avoid-break">
                      <p className="font-heading font-bold uppercase text-neon-cyan print:text-black">Mix {m.mixNumber ?? (idx+1)} — {m.name} <span className="font-mono text-xs text-text-dim">({m.type}{m.stereo ? ', stereo' : ''})</span></p>
                      <p className="mt-1 font-mono text-[10px] text-text-dim print:text-gray-600">Proveedor: {m.provider || 'venue'}</p>
                      {m.notes && <p className="mt-1 font-mono text-xs text-[#d0d0dd] print:text-gray-700">{m.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </BlockPreview>
          </div>

          <div className="print-avoid-break">
          <BlockPreview title="Backline">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="font-heading text-sm font-bold uppercase tracking-wider text-neon-cyan print:text-black">Aporta la banda</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-xs text-[#d0d0dd] print:text-gray-700">
                  {rider.backline.bandItems.filter((it)=>it && it.text).length ? rider.backline.bandItems.filter((it)=>it && it.text).map((it, i) => <li key={it.id || i}>{it.text}{it.category && it.category !== 'general' ? <span className="text-text-dim"> ({it.category})</span> : null}</li>) : <li className="list-none text-text-dim">(sin ítems)</li>}
                </ul>
              </div>
              <div>
                <p className="font-heading text-sm font-bold uppercase tracking-wider text-neon-amber print:text-black">Aporta el venue</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-xs text-[#d0d0dd] print:text-gray-700">
                  {rider.backline.venueItems.filter((it)=>it && it.text).length ? rider.backline.venueItems.filter((it)=>it && it.text).map((it, i) => <li key={it.id || i}>{it.text}{it.category && it.category !== 'general' ? <span className="text-text-dim"> ({it.category})</span> : null}</li>) : <li className="list-none text-text-dim">(sin ítems)</li>}
                </ul>
              </div>
            </div>
          </BlockPreview>
          </div>

          <div className="print-avoid-break">
          <BlockPreview title="Specs técnicas / Requerimientos">
            <div className="grid gap-3 md:grid-cols-2 font-mono text-xs text-[#d0d0dd] print:text-gray-700">
              <div className="border border-[#2a2a4a] p-3 print:border-gray-300">
                <p><span className="text-text-dim">FOH:</span> {rider.technicalSpecs?.fohConsoleMin || '—'}</p>
                <p className="mt-1"><span className="text-text-dim">Monitores:</span> {rider.technicalSpecs?.monitorsConsole || '—'}</p>
                <p className="mt-1"><span className="text-text-dim">PA:</span> {rider.technicalSpecs?.paNotes || '—'}</p>
              </div>
              <div className="border border-[#2a2a4a] p-3 print:border-gray-300">
                <p><span className="text-text-dim">Tomas 220V escenario:</span> {rider.technicalSpecs?.powerOutlets || '—'}</p>
                <p className="mt-1"><span className="text-text-dim">Soundcheck:</span> {rider.technicalSpecs?.soundcheckMinutes ? `${rider.technicalSpecs.soundcheckMinutes} min` : '—'}</p>
                <p className="mt-1"><span className="text-text-dim">Canales / +48V:</span> {rider.inputList.length} canales · {rider.inputList.filter(c=>c.phantom).length} con phantom</p>
              </div>
              {rider.technicalSpecs?.generalNotes && <div className="md:col-span-2 border border-[#2a2a4a] p-3 print:border-gray-300"><span className="text-text-dim">Notas:</span> {rider.technicalSpecs.generalNotes}</div>}
            </div>
            <p className="mt-3 font-mono text-[10px] text-text-dim print:text-gray-600">* Micrófonos/DI/amps indicados como referencia: se aceptan equivalentes profesionales de calidad similar o superior.</p>
          </BlockPreview>
          </div>
        </div>

        <div className="mt-10 border-t border-[#2a2a4a] pt-4 font-mono text-[10px] text-text-dim print:border-gray-300 print:text-gray-500">
          Generado con VIZCOSO RIDER — vizcosoentertainment.cl
        </div>
      </div>
    </section>
  );
}

function BlockPreview({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 font-heading text-lg font-bold uppercase tracking-wider text-white print:text-black"><span className="text-neon-magenta print:text-black">//</span> {title}</h3>
      {children}
    </div>
  );
}
function Empty() { return <p className="font-mono text-xs text-text-dim">(sin datos)</p>; }
