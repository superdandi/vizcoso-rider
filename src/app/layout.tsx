import type { Metadata } from "next";
import "./globals.css";
import { Exo_2, Rajdhani, VT323 } from "next/font/google";
import { cn } from "@/lib/utils";
import DigitalRain from "@/components/DigitalRain";
import ProximityGlow from "@/components/ProximityGlow";
import SoundEffects from "@/components/SoundEffects";

const exo2 = Exo_2({ subsets: ["latin"], variable: "--font-sans" });
const rajdhani = Rajdhani({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-heading" });
const vt323 = VT323({ subsets: ["latin"], weight: "400", variable: "--font-mono" });

export const metadata: Metadata = {
  title: "VIZCOSO RIDER — Generador de Riders Técnicos",
  description: "Generador de riders técnicos profesionales. Crea, carga y exporta riders de escenario: lineup, stage plot, input list, monitores y backline.",
  other: { "theme-color": "#0a0a0f" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={cn("scroll-smooth", "font-sans", exo2.variable, rajdhani.variable, vt323.variable, "dark")}>
      <body className="scanline-overlay antialiased">
        <DigitalRain />
        <ProximityGlow />
        <SoundEffects />
        <main className="relative z-10 min-h-screen">{children}</main>
      </body>
    </html>
  );
}
