"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, Upload, Plus, Trash2, FilePlus2, Music2, Mic2, MonitorSpeaker, Box, Eye, Layout, ListMusic, Info } from "lucide-react";
import type { Rider, Musician, Instrument, InputChannel, MonitorMix, StageItem } from "@/types/rider";
import { EMPTY_RIDER } from "@/types/rider";
import { parseRider, downloadRider, readRiderFile } from "@/lib/riderIO";
import { uid } from "@/lib/id";
import { PRESETS } from "@/data/presets";
import { STAGE_ICONS, STAGE_ITEM_TYPES, StageIcon } from "@/components/stage/stageIcons";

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
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rider)); } catch { /* ignore */ }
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
      <nav className="no-print mb-6 flex gap-1 overflow-x-auto border-b border-[#2a2a4a]">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`tab-btn flex items-center gap-2 ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}>
            <Icon size={14} /> {label}
          </button>
        ))}
      </nav>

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
      </div>
    </section>
  );
}

/* ---------------- LINEUP ---------------- */
function LineupTab({ rider, update, applyPreset }: { rider: Rider; update: (m: (d: Rider) => void) => void; applyPreset: (id: string) => void }) {
  const [presetId, setPresetId] = useState(PRESETS[0]?.id || "");
  function addMusician() {
    update((d) => { d.lineup.push({ id: uid("m"), name: "", instruments: [{ id: uid("ins"), role: "voz", instrument: "standard", config: {} }] }); });
  }
  function removeMusician(id: string) {
    update((d) => { d.lineup = d.lineup.filter((m) => m.id !== id); d.inputList = d.inputList.filter((i) => i.musicianId !== id); });
  }
  function addInstrument(mid: string) {
    update((d) => { const m = d.lineup.find((x) => x.id === mid); if (m) m.instruments.push({ id: uid("ins"), role: "instrumento", instrument: "standard", config: {} }); });
  }
  function removeInstrument(mid: string, iid: string) {
    update((d) => { const m = d.lineup.find((x) => x.id === mid); if (!m) return; m.instruments = m.instruments.filter((i) => i.id !== iid); d.inputList = d.inputList.filter((i) => i.instrumentId !== iid); });
  }
  function setMusician(mid: string, name: string) { update((d) => { const m = d.lineup.find((x) => x.id === mid); if (m) m.name = name; }); }
  function setInst(mid: string, iid: string, patch: Partial<Instrument>) { update((d) => { const m = d.lineup.find((x) => x.id === mid); const ins = m?.instruments.find((i) => i.id === iid); if (ins) Object.assign(ins, patch); }); }

  return (
    <section className="animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="section-title">Lineup <span className="text-neon-cyan">//</span> Formación</h2>
          <p className="section-sub">Agrega integrantes y sus instrumentos. O carga una formación prearmada.</p>
        </div>
        <button className="btn-neon" onClick={addMusician}><Plus size={15} /> Agregar integrante</button>
      </div>

      <div className="card-cyber card-glow mt-6 p-5">
        <p className="field-label mb-3">Cargar configuración prearmada (paso 2)</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select className="field-input sm:max-w-md" value={presetId} onChange={(e) => setPresetId(e.target.value)}>
            {PRESETS.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.description}</option>)}
          </select>
          <button className="btn-neon btn-neon-cyan" onClick={() => applyPreset(presetId)}>Cargar preset</button>
        </div>
        <p className="mt-2 font-mono text-xs text-text-dim">El preset precarga lineup, stage plot, input list, monitores y backline. Luego puedes editar todo.</p>
      </div>

      <div className="mt-6 space-y-4">
        {rider.lineup.length === 0 && <div className="card-cyber p-8 text-center font-mono text-text-dim">No hay integrantes aún. Agrega uno o carga un preset.</div>}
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
              {m.instruments.map((ins) => (
                <div key={ins.id} className="grid gap-3 border border-[#2a2a4a] bg-black/20 p-3 md:grid-cols-[1fr_1fr_auto]">
                  <div>
                    <label className="field-label">Rol / instrumento</label>
                    <input className="field-input" placeholder="ej: guitarra, voz, bajo, bateria" value={ins.role} onChange={(e) => setInst(m.id, ins.id, { role: e.target.value })} />
                  </div>
                  <div>
                    <label className="field-label">Tipo / modelo</label>
                    <input className="field-input" placeholder="ej: electrica, sm58, standard" value={ins.instrument} onChange={(e) => setInst(m.id, ins.id, { instrument: e.target.value })} />
                  </div>
                  <div className="flex items-end">
                    <button className="btn-neon btn-neon-amber btn-sm" onClick={() => removeInstrument(m.id, ins.id)}><Trash2 size={13} /></button>
                  </div>
                  <div className="md:col-span-3">
                    <label className="field-label">Notas / config (texto libre)</label>
                    <input className="field-input" placeholder="ej: amp propio, DI, 88 teclas, 5 cuerdas..." value={configNote(ins)} onChange={(e) => setInst(m.id, ins.id, { config: { ...ins.config, note: e.target.value } })} />
                    {configDetails(ins) && <p className="mt-1 font-mono text-[10px] text-text-dim">config: {configDetails(ins)}</p>}
                  </div>
                </div>
              ))}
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
function defaultChannelsForInstrument(roleRaw: string, instrument: string, config: Record<string, any>): Array<Pick<InputChannel, 'source'|'mic'|'provider'|'position'|'notes'>> {
  const role = (roleRaw || '').toLowerCase();
  const inst = (instrument || '').toLowerCase();
  if (role.includes('voz') || role.includes('vocal') || role.includes('voice')) {
    const mic = config.mic ? String(config.mic).toUpperCase() : 'SM58';
    return [{ source: 'Voz', mic, provider: 'venue', position: 'Boom stand', notes: '' }];
  }
  if (role.includes('bateria') || role.includes('drum')) {
    const level = String(config.mikingLevel || 'estandar').toLowerCase();
    const base = [
      { source: 'Kick', mic: 'Beta 52 / D112', provider: 'venue', position: 'Bombo', notes: '' },
      { source: 'Snare', mic: 'SM57', provider: 'venue', position: 'Caja top', notes: '' },
      { source: 'OH L', mic: 'Condenser', provider: 'venue', position: 'Overhead L', notes: '' },
      { source: 'OH R', mic: 'Condenser', provider: 'venue', position: 'Overhead R', notes: '' },
    ];
    if (level === 'minimo' || level === 'mínimo') return [base[0], base[2], base[3]];
    if (level === 'completo' || level === 'full') return [
      base[0], base[1],
      { source: 'Hi-Hat', mic: 'Condenser pequeño', provider: 'venue', position: 'Hi-hat', notes: '' },
      { source: 'Tom 1', mic: 'e604 / MD421', provider: 'venue', position: 'Tom', notes: '' },
      { source: 'Tom 2', mic: 'e604 / MD421', provider: 'venue', position: 'Floor tom', notes: '' },
      base[2], base[3],
    ];
    return base;
  }
  if (role.includes('bajo') || role.includes('bass')) {
    const src = String(config.source || '').toLowerCase();
    if (src.includes('amp') && src.includes('di')) return [
      { source: 'Bajo DI', mic: 'DI Box', provider: 'venue', position: 'DI post', notes: '' },
      { source: 'Bajo Amp', mic: 'MD421 / SM57', provider: 'venue', position: 'Amp bajo', notes: '' },
    ];
    return [{ source: 'Bajo DI', mic: 'DI Box', provider: 'venue', position: 'Directo', notes: '' }];
  }
  if (role.includes('guitarra') || role.includes('guitar')) {
    if (inst.includes('acust') || inst.includes('electroac')) return [{ source: 'Guitarra Acústica', mic: 'DI Box', provider: 'banda', position: 'Directo', notes: '' }];
    return [{ source: 'Guitarra Amp', mic: 'SM57 / e906', provider: 'venue', position: 'Amp guitarra', notes: '' }];
  }
  if (role.includes('tecl') || role.includes('key') || role.includes('piano') || role.includes('synth')) {
    return [
      { source: 'Keys L', mic: 'DI Box', provider: 'banda', position: 'Directo L', notes: '' },
      { source: 'Keys R', mic: 'DI Box', provider: 'banda', position: 'Directo R', notes: '' },
    ];
  }
  if (role.includes('saxo') || role.includes('tromp') || role.includes('tromb') || role.includes('brass') || role.includes('viento') || role.includes('horn')) {
    return [{ source: roleRaw, mic: 'SM57 / MD421', provider: 'venue', position: 'Campana / frente', notes: '' }];
  }
  if (role.includes('perc')) {
    return [{ source: roleRaw, mic: 'SM57', provider: 'venue', position: 'Percusión', notes: '' }];
  }
  return [{ source: roleRaw || 'Fuente', mic: '', provider: 'venue', position: '', notes: inst }];
}

function InputsTab({ rider, update }: { rider: Rider; update: (m: (d: Rider) => void) => void }) {
  function addRow() {
    update((d) => {
      const ch = d.inputList.length ? Math.max(...d.inputList.map((i) => i.channel)) + 1 : 1;
      d.inputList.push({ id: uid("in"), channel: ch, source: "", mic: "", provider: "venue", position: "", notes: "", musicianId: "", instrumentId: "" });
    });
  }
  function removeRow(id: string) { update((d) => { d.inputList = d.inputList.filter((i) => i.id !== id); }); }
  function setRow(id: string, patch: Partial<InputChannel>) { update((d) => { const r = d.inputList.find((i) => i.id === id); if (r) Object.assign(r, patch); }); }

  function generateFromLineup() {
    update((d) => {
      const existing = new Set(d.inputList.map((i) => `${i.musicianId}:${i.instrumentId}:${i.source}`));
      let ch = d.inputList.length ? Math.max(...d.inputList.map((i) => i.channel)) + 1 : 1;
      for (const m of d.lineup) {
        for (const ins of m.instruments) {
          const defs = defaultChannelsForInstrument(ins.role, ins.instrument, (ins.config || {}) as Record<string, any>);
          for (const def of defs) {
            const source = def.source === 'Voz' || def.source === ins.role ? `${m.name || 'Músico'} - ${def.source}` : `${m.name || 'Músico'} - ${def.source}`;
            const key = `${m.id}:${ins.id}:${source}`;
            if (existing.has(key)) continue;
            existing.add(key);
            d.inputList.push({ id: uid("in"), channel: ch++, source, mic: def.mic, provider: def.provider, position: def.position, notes: def.notes, musicianId: m.id, instrumentId: ins.id });
          }
        }
      }
    });
  }

  function renumber() {
    update((d) => { d.inputList.sort((a,b)=>a.channel-b.channel).forEach((r, i) => { r.channel = i + 1; }); });
  }

  return (
    <section className="animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="section-title">Input List <span className="text-neon-cyan">//</span> Canales</h2>
          <p className="section-sub">Lista de canales. Genera filas desde el lineup (con defaults por instrumento) o agrégalas manualmente.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-neon btn-neon-cyan" onClick={generateFromLineup}><ListMusic size={15} /> Generar desde lineup</button>
          <button className="btn-neon btn-neon-amber" onClick={renumber}>Renumerar</button>
          <button className="btn-neon" onClick={addRow}><Plus size={15} /> Agregar canal</button>
        </div>
      </div>

      <div className="card-cyber card-glow mt-6 overflow-auto p-4">
        <table className="table-cyber min-w-[900px]">
          <thead>
            <tr>
              <th className="w-14">#</th>
              <th>Fuente</th>
              <th>Mic / DI</th>
              <th>Proveedor</th>
              <th>Posición</th>
              <th>Notas</th>
              <th className="w-12"></th>
            </tr>
          </thead>
          <tbody>
            {rider.inputList.map((row) => (
              <tr key={row.id}>
                <td><input className="field-input !py-1 w-14" type="number" value={row.channel} onChange={(e) => setRow(row.id, { channel: Number(e.target.value) })} /></td>
                <td><input className="field-input !py-1" value={row.source} onChange={(e) => setRow(row.id, { source: e.target.value })} placeholder="Fuente" /></td>
                <td><input className="field-input !py-1" value={row.mic} onChange={(e) => setRow(row.id, { mic: e.target.value })} placeholder="Mic / DI" /></td>
                <td>
                  <select className="field-input !py-1" value={row.provider} onChange={(e) => setRow(row.id, { provider: e.target.value })}>
                    <option value="venue">venue</option>
                    <option value="banda">banda</option>
                    <option value="a definir">a definir</option>
                  </select>
                </td>
                <td><input className="field-input !py-1" value={row.position} onChange={(e) => setRow(row.id, { position: e.target.value })} placeholder="Posición" /></td>
                <td><input className="field-input !py-1" value={row.notes} onChange={(e) => setRow(row.id, { notes: e.target.value })} placeholder="Notas" /></td>
                <td><button className="text-neon-amber hover:text-white" onClick={() => removeRow(row.id)}><Trash2 size={14} /></button></td>
              </tr>
            ))}
            {rider.inputList.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center font-mono text-text-dim">Sin canales. Genera desde el lineup o agrega manualmente.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ---------------- MONITORS ---------------- */
function MonitorsTab({ rider, update }: { rider: Rider; update: (m: (d: Rider) => void) => void }) {
  function addMon() { update((d) => { d.monitors.push({ id: uid("mon"), name: `Monitor ${d.monitors.length + 1}`, type: "wedge", channels: [], notes: "" }); }); }
  function removeMon(id: string) { update((d) => { d.monitors = d.monitors.filter((m) => m.id !== id); }); }
  function setMon(id: string, patch: Partial<MonitorMix>) { update((d) => { const m = d.monitors.find((x) => x.id === id); if (m) Object.assign(m, patch); }); }
  function generateFromLineup() {
    update((d) => {
      const existing = new Set(d.monitors.map((mo) => mo.musicianId || mo.name));
      for (const m of d.lineup) {
        const key = m.id || m.name;
        if (existing.has(key)) continue;
        existing.add(key);
        const label = m.name || m.instruments[0]?.role || 'Músico';
        d.monitors.push({ id: uid('mon'), name: `Monitor ${label}`, type: 'wedge', channels: [], notes: '', musicianId: m.id, instrumentId: m.instruments[0]?.id });
      }
    });
  }

  return (
    <section className="animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="section-title">Monitores <span className="text-neon-cyan">//</span> Envíos</h2>
          <p className="section-sub">Mezclas de monitor / sidefills para cada músico.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-neon btn-neon-cyan" onClick={generateFromLineup}><MonitorSpeaker size={15} /> Generar desde lineup</button>
          <button className="btn-neon" onClick={addMon}><Plus size={15} /> Agregar monitor</button>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {rider.monitors.length === 0 && <div className="card-cyber p-8 text-center font-mono text-text-dim">Sin monitores. Agrega uno.</div>}
        {rider.monitors.map((m, idx) => (
          <div key={m.id} className="card-cyber card-glow grid gap-4 p-5 md:grid-cols-[1fr_180px_1fr_auto]">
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
  function addItem(side: "bandItems" | "venueItems") { update((d) => { d.backline[side].push({ id: uid("bl"), text: "", category: "general" }); }); }
  function removeItem(side: "bandItems" | "venueItems", idx: number) { update((d) => { d.backline[side].splice(idx, 1); }); }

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
      <h2 className="section-title">Backline <span className="text-neon-cyan">//</span> Equipamiento</h2>
      <p className="section-sub">Qué aporta la banda y qué debe proveer el venue.</p>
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
          <p className="font-mono text-xs tracking-[0.25em] text-neon-cyan print:text-gray-600">RIDER TÉCNICO</p>
          <h2 className="mt-2 font-heading text-3xl font-bold uppercase tracking-wider text-white print:text-black">{a.name || "(Nombre de la banda)"}</h2>
          {a.description && <p className="mt-2 max-w-3xl text-sm text-[#d0d0dd] print:text-gray-700">{a.description}</p>}
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-text-dim print:text-gray-600">
            {a.contact && <span>Contacto: <span className="text-neon-cyan print:text-black">{a.contact}</span></span>}
            {a.date && <span>Fecha: <span className="text-neon-cyan print:text-black">{a.date}</span></span>}
            {a.version && <span>Versión: <span className="text-neon-cyan print:text-black">{a.version}</span></span>}
          </div>
        </div>

        <div className="mt-8 grid gap-8">
          <BlockPreview title="Lineup / Formación">
            {rider.lineup.length === 0 ? <Empty /> : (
              <div className="grid gap-3 md:grid-cols-2">
                {rider.lineup.map((m) => (
                  <div key={m.id} className="border border-[#2a2a4a] bg-black/20 p-4 print:border-gray-300 print:bg-white">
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

          <BlockPreview title="Stage Plot">
            <p className="mb-3 font-mono text-xs text-text-dim print:text-gray-600">Preset: {rider.stagePlot.preset} · {rider.stagePlot.width}x{rider.stagePlot.height} · {rider.stagePlot.items.length} elementos</p>
            <div className="overflow-auto">
              <div className="relative mx-auto border border-neon-cyan/40 bg-[#07070c] print:border-gray-400 print:bg-white"
                style={{ width: rider.stagePlot.width, height: rider.stagePlot.height, maxWidth: "100%" }}>
                <div className="absolute bottom-0 left-0 right-0 border-t-2 border-neon-magenta/60 py-1 text-center font-mono text-[10px] tracking-[0.3em] text-neon-magenta/70 print:text-gray-600">▼ PÚBLICO / FOH ▼</div>
                {rider.stagePlot.items.map((it) => (
                  <div key={it.id} className="absolute" style={{ left: it.x, top: it.y, transform: `rotate(${it.rotation || 0}deg) scale(${it.scaleX || 1})`, transformOrigin: 'center center' }}>
                    <div className="flex flex-col items-center">
                      <StageIcon type={it.type} size={48} />
                      <span className="mt-1 max-w-[90px] truncate bg-black/70 px-1 font-mono text-[9px] tracking-wider text-neon-cyan print:bg-white print:text-black">{it.label}</span>
                    </div>
                  </div>
                ))}
                {rider.stagePlot.items.length === 0 && <div className="flex h-full items-center justify-center font-mono text-sm text-text-dim">(sin elementos en el stage plot)</div>}
              </div>
            </div>
          </BlockPreview>

          <BlockPreview title="Input List">
            {rider.inputList.length === 0 ? <Empty /> : (
              <div className="overflow-auto">
                <table className="table-cyber min-w-[700px]">
                  <thead><tr><th>#</th><th>Fuente</th><th>Mic / DI</th><th>Proveedor</th><th>Posición</th><th>Notas</th></tr></thead>
                  <tbody>
                    {rider.inputList.sort((a,b)=>a.channel-b.channel).map((r) => (
                      <tr key={r.id}><td className="font-mono text-neon-magenta print:text-black">{r.channel}</td><td>{r.source}</td><td>{r.mic}</td><td>{r.provider}</td><td>{r.position}</td><td>{r.notes}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </BlockPreview>

          <BlockPreview title="Monitores">
            {rider.monitors.length === 0 ? <Empty /> : (
              <div className="grid gap-3 md:grid-cols-2">
                {rider.monitors.map((m) => (
                  <div key={m.id} className="border border-[#2a2a4a] bg-black/20 p-3 print:border-gray-300 print:bg-white">
                    <p className="font-heading font-bold uppercase text-neon-cyan print:text-black">{m.name} <span className="font-mono text-xs text-text-dim">({m.type})</span></p>
                    {m.notes && <p className="mt-1 font-mono text-xs text-[#d0d0dd] print:text-gray-700">{m.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </BlockPreview>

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
