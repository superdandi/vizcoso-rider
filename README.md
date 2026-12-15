# VIZCOSO RIDER

Generador de **riders técnicos** profesionales (web estática). Permite crear, cargar y exportar riders de escenario: info, lineup, stage plot, input list, monitores y backline.

- **Estático** (Next.js export) — publicable en GitHub Pages.
- **Sin backend**: cargar/guardar es solo del lado del cliente (import/export JSON). Borrador automático en `localStorage`.
- **Presets prearmados**: formaciones estándar (cuarteto jazz, banda rock, trío, dúo guitarra+voz) para arrancar rápido y luego editar.
- **Diseño**: reutiliza el lenguaje visual de VIZCOSO (neon/glitch, DigitalRain, ProximityGlow).

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # export estático -> /out
```

## Estructura

- `src/components/rider/RiderApp.tsx` — app principal (tabs Info/Lineup/Stage Plot/Input List/Monitores/Backline/Preview).
- `src/components/stage/stageIcons.tsx` — iconos SVG del stage plot.
- `src/data/presets/` — presets prearmados (mismo esquema que el rider).
- `src/types/rider.ts` — esquema del rider.
- `examples/` — exports reales del Vizcoso Rider original (fixtures / referencia del formato).

## Formato

El rider se guarda/carga como JSON (ver `examples/`). Compatible con los exports originales.

## Deploy

Push a `main` -> GitHub Actions publica en GitHub Pages (`basePath: /vizcoso-rider`).
