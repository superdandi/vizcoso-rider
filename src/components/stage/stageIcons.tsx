import React from "react";

export type IconProps = { size?: number; color?: string; label?: string };

const S = ({ children, size = 64, label }: { children: React.ReactNode; size?: number; label?: string }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label={label}>
    {children}
  </svg>
);

const stroke = "#00ffff";
const accent = "#ff00ff";

export const STAGE_ICONS: Record<string, { label: string; icon: (p: IconProps) => React.ReactElement }> = {
  "mic-vocal": { label: "Mic Voz", icon: ({ size = 48 }) => (
    <S size={size} label="Mic voz">
      <circle cx="32" cy="16" r="8" stroke={stroke} strokeWidth="2"/>
      <rect x="28" y="24" width="8" height="16" rx="2" stroke={stroke} strokeWidth="2"/>
      <line x1="32" y1="40" x2="32" y2="56" stroke={stroke} strokeWidth="2"/>
      <line x1="22" y1="56" x2="42" y2="56" stroke={stroke} strokeWidth="2"/>
      <line x1="24" y1="48" x2="40" y2="48" stroke={stroke} strokeWidth="2"/>
    </S>
  )},
  "mic-dynamic-instrument": { label: "Mic Instrumento", icon: ({ size = 48 }) => (
    <S size={size} label="Mic instrumento">
      <rect x="20" y="10" width="24" height="12" rx="4" stroke={accent} strokeWidth="2"/>
      <line x1="32" y1="22" x2="32" y2="40" stroke={accent} strokeWidth="2"/>
      <line x1="24" y1="40" x2="40" y2="40" stroke={accent} strokeWidth="2"/>
      <line x1="26" y1="40" x2="22" y2="56" stroke={accent} strokeWidth="2"/>
      <line x1="38" y1="40" x2="42" y2="56" stroke={accent} strokeWidth="2"/>
      <line x1="18" y1="56" x2="26" y2="56" stroke={accent} strokeWidth="2"/>
      <line x1="38" y1="56" x2="46" y2="56" stroke={accent} strokeWidth="2"/>
    </S>
  )},
  "guitar-electric": { label: "Guitarra Eléctrica", icon: ({ size = 48 }) => (
    <S size={size} label="Guitarra eléctrica">
      <line x1="44" y1="8" x2="26" y2="30" stroke={stroke} strokeWidth="2"/>
      <rect x="40" y="4" width="10" height="6" rx="1" stroke={stroke} strokeWidth="2"/>
      <path d="M18 30 C10 30 8 40 12 48 C16 56 26 58 30 52 C34 58 42 54 42 46 C42 38 36 32 28 30 Z" stroke={stroke} strokeWidth="2"/>
      <circle cx="26" cy="44" r="4" stroke={accent} strokeWidth="1.5"/>
    </S>
  )},
  "guitar-acoustic": { label: "Guitarra Acústica", icon: ({ size = 48 }) => (
    <S size={size} label="Guitarra acústica">
      <line x1="44" y1="8" x2="28" y2="28" stroke={stroke} strokeWidth="2"/>
      <rect x="40" y="4" width="10" height="6" rx="1" stroke={stroke} strokeWidth="2"/>
      <ellipse cx="24" cy="44" rx="14" ry="14" stroke={stroke} strokeWidth="2"/>
      <ellipse cx="26" cy="34" rx="8" ry="7" stroke={stroke} strokeWidth="2"/>
      <circle cx="24" cy="46" r="4" stroke={accent} strokeWidth="1.5"/>
    </S>
  )},
  "bass-electric": { label: "Bajo", icon: ({ size = 48 }) => (
    <S size={size} label="Bajo">
      <line x1="44" y1="8" x2="26" y2="30" stroke={accent} strokeWidth="2.5"/>
      <rect x="40" y="4" width="10" height="6" rx="1" stroke={accent} strokeWidth="2"/>
      <path d="M18 30 C10 30 8 40 12 48 C16 56 26 58 30 52 C34 58 42 54 42 46 C42 38 36 32 28 30 Z" stroke={accent} strokeWidth="2"/>
      <circle cx="26" cy="44" r="4" stroke={stroke} strokeWidth="1.5"/>
    </S>
  )},
  "drum-kit-full": { label: "Batería", icon: ({ size = 48 }) => (
    <S size={size} label="Batería">
      <circle cx="32" cy="42" r="12" stroke={stroke} strokeWidth="2"/>
      <circle cx="32" cy="42" r="3" stroke={stroke} strokeWidth="1.5"/>
      <line x1="20" y1="42" x2="12" y2="54" stroke={stroke} strokeWidth="1.5"/>
      <line x1="44" y1="42" x2="52" y2="54" stroke={stroke} strokeWidth="1.5"/>
      <ellipse cx="14" cy="28" rx="8" ry="3" stroke={accent} strokeWidth="1.5"/>
      <line x1="14" y1="31" x2="14" y2="50" stroke={accent} strokeWidth="1.5"/>
      <ellipse cx="50" cy="24" rx="8" ry="3" stroke={accent} strokeWidth="1.5"/>
      <line x1="50" y1="27" x2="50" y2="50" stroke={accent} strokeWidth="1.5"/>
      <line x1="32" y1="30" x2="32" y2="16" stroke={stroke} strokeWidth="1.5"/>
      <ellipse cx="32" cy="14" rx="7" ry="2.5" stroke={stroke} strokeWidth="1.5"/>
    </S>
  )},
  "keys": { label: "Teclado", icon: ({ size = 48 }) => (
    <S size={size} label="Teclado">
      <rect x="6" y="24" width="52" height="20" rx="2" stroke={stroke} strokeWidth="2"/>
      <line x1="16" y1="24" x2="16" y2="44" stroke={stroke} strokeWidth="1"/>
      <line x1="26" y1="24" x2="26" y2="44" stroke={stroke} strokeWidth="1"/>
      <line x1="36" y1="24" x2="36" y2="44" stroke={stroke} strokeWidth="1"/>
      <line x1="46" y1="24" x2="46" y2="44" stroke={stroke} strokeWidth="1"/>
      <rect x="13" y="24" width="6" height="10" fill="#0a0a0f" stroke={accent} strokeWidth="1"/>
      <rect x="23" y="24" width="6" height="10" fill="#0a0a0f" stroke={accent} strokeWidth="1"/>
      <rect x="39" y="24" width="6" height="10" fill="#0a0a0f" stroke={accent} strokeWidth="1"/>
      <line x1="10" y1="44" x2="10" y2="56" stroke={stroke} strokeWidth="1.5"/>
      <line x1="54" y1="44" x2="54" y2="56" stroke={stroke} strokeWidth="1.5"/>
    </S>
  )},
  "synth": { label: "Sintetizador", icon: ({ size = 48 }) => (
    <S size={size} label="Sintetizador">
      <rect x="6" y="20" width="52" height="24" rx="2" stroke={accent} strokeWidth="2"/>
      <line x1="16" y1="32" x2="16" y2="44" stroke={accent} strokeWidth="1"/>
      <line x1="26" y1="32" x2="26" y2="44" stroke={accent} strokeWidth="1"/>
      <line x1="36" y1="32" x2="36" y2="44" stroke={accent} strokeWidth="1"/>
      <line x1="46" y1="32" x2="46" y2="44" stroke={accent} strokeWidth="1"/>
      <rect x="13" y="32" width="6" height="7" fill="#0a0a0f" stroke={stroke} strokeWidth="1"/>
      <rect x="23" y="32" width="6" height="7" fill="#0a0a0f" stroke={stroke} strokeWidth="1"/>
      <rect x="39" y="32" width="6" height="7" fill="#0a0a0f" stroke={stroke} strokeWidth="1"/>
      <circle cx="14" cy="26" r="2" stroke={stroke} strokeWidth="1"/>
      <circle cx="22" cy="26" r="2" stroke={stroke} strokeWidth="1"/>
      <circle cx="30" cy="26" r="2" stroke={stroke} strokeWidth="1"/>
    </S>
  )},
  "amp-guitar": { label: "Amp Guitarra", icon: ({ size = 48 }) => (
    <S size={size} label="Amp guitarra">
      <rect x="10" y="18" width="44" height="32" rx="2" stroke={stroke} strokeWidth="2"/>
      <circle cx="32" cy="34" r="10" stroke={stroke} strokeWidth="1.5"/>
      <circle cx="32" cy="34" r="3" stroke={accent} strokeWidth="1.5"/>
      <line x1="18" y1="22" x2="46" y2="22" stroke={stroke} strokeWidth="1"/>
      <circle cx="20" cy="24" r="1.5" fill={accent}/>
      <circle cx="26" cy="24" r="1.5" fill={accent}/>
    </S>
  )},
  "amp-bass": { label: "Amp Bajo", icon: ({ size = 48 }) => (
    <S size={size} label="Amp bajo">
      <rect x="8" y="16" width="48" height="36" rx="2" stroke={accent} strokeWidth="2"/>
      <circle cx="24" cy="36" r="8" stroke={accent} strokeWidth="1.5"/>
      <circle cx="44" cy="36" r="8" stroke={accent} strokeWidth="1.5"/>
      <circle cx="24" cy="36" r="2.5" stroke={stroke} strokeWidth="1"/>
      <circle cx="44" cy="36" r="2.5" stroke={stroke} strokeWidth="1"/>
      <line x1="16" y1="20" x2="48" y2="20" stroke={accent} strokeWidth="1"/>
    </S>
  )},
  "di-box": { label: "DI Box", icon: ({ size = 48 }) => (
    <S size={size} label="DI box">
      <rect x="16" y="20" width="32" height="20" rx="2" stroke={stroke} strokeWidth="2"/>
      <text x="32" y="34" textAnchor="middle" fill={stroke} fontSize="10" fontFamily="monospace">DI</text>
      <line x1="10" y1="30" x2="16" y2="30" stroke={accent} strokeWidth="1.5"/>
      <line x1="48" y1="30" x2="54" y2="30" stroke={accent} strokeWidth="1.5"/>
    </S>
  )},
  "monitor-wedge": { label: "Monitor", icon: ({ size = 48 }) => (
    <S size={size} label="Monitor">
      <path d="M12 46 L20 20 L44 20 L52 46 Z" stroke={accent} strokeWidth="2"/>
      <circle cx="32" cy="34" r="7" stroke={accent} strokeWidth="1.5"/>
      <circle cx="32" cy="34" r="2" fill={accent}/>
    </S>
  )},
};

export const STAGE_ITEM_TYPES = Object.keys(STAGE_ICONS);

export function StageIcon({ type, size = 48 }: { type: string; size?: number }) {
  const entry = STAGE_ICONS[type];
  if (!entry) return <S size={size}><rect x="12" y="12" width="40" height="40" rx="4" stroke="#888" strokeWidth="2"/><text x="32" y="36" textAnchor="middle" fill="#888" fontSize="8">{type.slice(0,6)}</text></S>;
  return entry.icon({ size });
}
