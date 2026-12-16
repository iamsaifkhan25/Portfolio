"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

// Shared conditions for every 3D scene on the site: only load WebGL when the
// browser can draw it, only animate while the scene is on screen, and hold a
// still frame when the visitor asks for reduced motion.

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

let webglSupport: boolean | null = null;

// Data-saver mode skips WebGL entirely and keeps the CSS poster.
function canUseWebGL() {
  if (webglSupport !== null) return webglSupport;
  try {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return (webglSupport = false);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    webglSupport = Boolean(context);
    (context as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

export type WebGLState = "pending" | "ready" | "unsupported";

/**
 * "ready" once the page is idle and WebGL is available, so the 3D bundle never
 * competes with the first paint of the text and images. "pending" until then
 * (show a skeleton); "unsupported" means keep the static fallback for good.
 */
export function useDeferredWebGL(): WebGLState {
  const [state, setState] = useState<WebGLState>("pending");

  useEffect(() => {
    if (!canUseWebGL()) {
      const id = setTimeout(() => setState("unsupported"), 0);
      return () => clearTimeout(id);
    }
    const start = () => setState("ready");
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(start, 200);
    return () => clearTimeout(id);
  }, []);

  return state;
}

/** Whether the element is near the viewport; scenes stop rendering when it is not. */
export function useInView(ref: RefObject<Element | null>, rootMargin = "120px") {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
