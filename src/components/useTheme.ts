"use client";

import { useSyncExternalStore } from "react";
import { themeStorageKey, type Theme } from "@/lib/theme";

// The theme lives on <html data-theme>, set before paint by the inline script
// in layout.tsx. Components read it from there so every subscriber, including
// the 3D scenes, follows a toggle immediately.
function subscribe(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const getSnapshot = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const getServerSnapshot = (): Theme => "dark";

export function useTheme() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch {
    // Private browsing can refuse storage; the choice still applies to this page.
  }
}
