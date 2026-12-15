# VIZCOSO RIDER

Generador de **riders técnicos** profesionales (web estática). Permite crear, cargar y exportar riders de escenario.

- **Estático** (Next.js export) — publicable en GitHub Pages.
- **Sin backend**: todo corre en el navegador. Import/export JSON + borrador automático en `localStorage`.
- **Modelo de señal**: **Músico → N instrumentos → N canales**. Cada instrumento define su *captura* y el motor expande los canales (mic/DI, +48V, atril, notas) y los ordena para consola.
- **Presets** (cuarteto jazz, trío jazz, cuarteto rock, banda rock 2 guitarras+voz, power trío, dúo guitarra+voz, DJ+voz, cumbia) como punto de partida.
- **Diseño**: lenguaje visual VIZCOSO (neon/glitch, DigitalRain, ProximityGlow).

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # export estático -> /out
```

## Cómo funciona (flujo)

1. **Info**: nombre/contacto/fecha, escala del venue (`autogestionado | club | festival`) y logo (opcional).
2. **Lineup**: agrega músicos y sus instrumentos. Cada instrumento se elige con **selectores** (Instrumento + Tipo/modelo dependiente; p. ej. Guitarra → eléctrica / electroacústica / acústica / clásica). Opción **“Otro (personalizado)”** permite texto libre. Luego eliges la **captura/salida** (ej. `amp+DI`, `DI activa`, `mic condensador`, `estéreo L/R`, miking de batería, etc.). La UI muestra el árbol **músico → instrumentos → canales**.
3. **Input List**: pulsa **Sincronizar desde lineup** para generar/actualizar canales (no pisa filas bloqueadas/editadas). Puedes **Aplicar escala** (re-sugiere mic/DI/+48V/atril según autogestionado/club/festival) y **Renumerar (orden consola)**.
4. **Monitores / Backline**: genera desde lineup y/o sugiere backline (DIs, mics, atriles, amps por escala, energía 220V).
5. **Preview**: imprime / guarda como PDF (layout con salto de página, totales de canales y +48V).

## Motor de captura (reglas clave)

- **Bajo/guitarra `amp_and_di`** => 2 canales: **DI** (activa recomendada, +48V, sin atril) + **Amp mic** (sin phantom, atril corto). (DI antes que amp en el orden de consola).
- **Electroacústica**: `DI activa` (obligatoria con pickup pasivo/piezo, +48V), `XLR directo` (preamp propio, sin DI, sin phantom), `mic condensador` (+48V), `DI+mic` (híbrido).
- **Pedalera/modeler** balanceada (Helix/Kemper/Quad Cortex/Fractal) => XLR directo (línea), sin caja DI.
- **Batería** por nivel: mínimo / estándar / completo (kick, snare, HH, toms, OH L/R, etc.) con +48V en condensadores.
- **Teclado/DJ** mono o estéreo L/R (DI). **Voz** mic boom.
- **Orden de consola**: batería → percusión → bajo (DI, amp) → guitarras (L→R) → teclas → vientos → DJ/secuencias → voces (lead/centro primero).

> Las marcas/modelos son **sugerencias**; siempre válidas como “o equivalente profesional”. La escala `autogestionado` prioriza opciones mínimas, accesibles y de bajo costo/wattaje.

## Validaciones

La Input List avisa: phantom/+48V faltante en condensador o DI activa, pickup pasivo sin DI activa, captura estéreo/amp+DI con canales incompletos, instrumentos sin canales, canales huérfanos, atril no definido, canales duplicados.

## Logo

El logo se carga en el navegador, se redimensiona (máx ~320px) y se guarda **dentro del JSON** (sin backend). Opción de invertir en impresión para logos blancos. Si `localStorage` se llena, el autosave omite el logo (el JSON exportado sí lo conserva).

## Formato / compatibilidad

- Export/import JSON (ver `examples/`). Esquema **v2** (`meta.schemaVersion: 2`) compatible hacia atrás con exports v1 (se migran/infiere al importar).
- Campos principales: `artist`, `meta` (venueTier), `technicalSpecs`, `lineup[musicians[].instruments[]]`, `stagePlot`, `inputList` (channel, source, mic, phantom, stand, provider, position, notes, musicianId, instrumentId, …), `monitors`, `backline`.

## Estructura

- `src/components/rider/RiderApp.tsx` — app principal (tabs).
- `src/lib/capture/` — motor (`engine`), catálogo/sugerencias (`catalog`), orden consola (`sort`), validaciones (`validate`).
- `src/lib/riderIO.ts` — parse/serialize/migración v1→v2.
- `src/lib/logo.ts` — resize de logo en cliente.
- `src/data/presets/` — presets.
- `src/types/rider.ts` — esquema.
- `examples/` — exports reales (fixtures).

## Deploy

Push a `main` -> GitHub Actions publica en GitHub Pages (`basePath: /vizcoso-rider`).
