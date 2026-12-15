"use client";

import { useEffect } from "react";
import { playHoverEnter, playHoverLeave, playClick } from "@/lib/sounds";

const INTERACTIVE = "a, button, [role='button'], input[type='submit'], input[type='button']";

export function useButtonSounds() {
  useEffect(() => {
    function onEnter(e: MouseEvent) {
      const el = (e.target as HTMLElement).closest(INTERACTIVE);
      if (el) playHoverEnter();
    }
    function onLeave(e: MouseEvent) {
      const el = (e.target as HTMLElement).closest(INTERACTIVE);
      if (el) playHoverLeave();
    }
    function onClick(e: MouseEvent) {
      const el = (e.target as HTMLElement).closest(INTERACTIVE);
      if (el) playClick();
    }

    document.addEventListener("mouseover", onEnter);
    document.addEventListener("mouseout", onLeave);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("mouseover", onEnter);
      document.removeEventListener("mouseout", onLeave);
      document.removeEventListener("click", onClick);
    };
  }, []);
}
