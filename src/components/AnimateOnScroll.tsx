"use client";
import { useEffect, useRef, type ReactNode } from "react";

type Animation = "fade-up" | "fade-left" | "fade-right" | "scale-in";
export default function AnimateOnScroll({ children, animation = "fade-up", delay = 0, className = "" }: { children: ReactNode; animation?: Animation; delay?: number; className?: string; }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { el.classList.add("in-view"); obs.unobserve(el); } }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{ opacity: 0 }}>
      <div className={`animate-${animation}`} style={{ animationDelay: `${delay}s`, animationPlayState: "paused" }}
        ref={(el) => { if (!el) return; const parent = el.parentElement; if (!parent) return; const obs = new MutationObserver(() => { if (parent.classList.contains("in-view")) { el.style.animationPlayState = "running"; parent.style.opacity = "1"; obs.disconnect(); } }); obs.observe(parent, { attributes: true }); }}>
        {children}
      </div>
    </div>
  );
}
