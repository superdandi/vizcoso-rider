'use client';
import { useEffect } from 'react';

function smootherstep(t: number): number { return t * t * t * (t * (t * 6 - 15) + 10); }
const GLOW_FACTOR = 0.82;

export default function ProximityGlow() {
  useEffect(() => {
    let rafId: number;
    function update() {
      const cards = document.querySelectorAll<HTMLElement>('.card-glow');
      const vh = window.innerHeight;
      const vpCenter = vh / 2;
      const maxDist = vh * 0.8;
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.top + rect.height / 2;
        const dist = Math.abs(cardCenter - vpCenter);
        const rawScroll = Math.max(0, 1 - dist / maxDist);
        const t = Math.max(0.03, Math.pow(smootherstep(rawScroll), 1.6));
        const s = t * GLOW_FACTOR;
        card.style.boxShadow = `
          0 0 ${10 * s}px rgba(255, 0, 255, ${0.15 * s}),
          inset 0 0 ${8 * s}px rgba(255, 0, 255, ${0.04 * s}),
          0 ${8 * s}px ${35 * s}px rgba(255, 0, 255, ${0.2 * s}),
          0 0 ${25 * s}px rgba(255, 0, 255, ${0.1 * s})
        `;
      }
      rafId = requestAnimationFrame(update);
    }
    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, []);
  return null;
}
