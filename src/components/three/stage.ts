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

/**
 * Screens at 1.5x density and up already draw smooth edges, so the scenes
 * skip multisampling there, which saves a large share of each frame's work.
 */
export function needsAntialias() {
  return window.devicePixelRatio < 1.5;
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

function subscribeHover(callback: () => void) {
  const query = window.matchMedia("(hover: hover)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

/** Whether the main pointer can hover (a mouse or trackpad rather than touch). */
export function useCanHover() {
  return useSyncExternalStore(subscribeHover, () => window.matchMedia("(hover: hover)").matches, () => true);
}

/**
 * Whether the visitor is engaging with the element's card (the closest
 * `article`): hovered or holding keyboard focus.
 */
export function useEngaged(ref: RefObject<Element | null>) {
  const [engaged, setEngaged] = useState(false);

  useEffect(() => {
    const host = ref.current?.closest("article") ?? ref.current;
    if (!host) return;
    const on = () => setEngaged(true);
    const off = () => setEngaged(host.matches(":hover") || host.contains(document.activeElement));
    const blur = (event: Event) => {
      const next = (event as FocusEvent).relatedTarget as Node | null;
      if (!next || !host.contains(next)) setEngaged(host.matches(":hover"));
    };
    host.addEventListener("pointerenter", on);
    host.addEventListener("pointerleave", off);
    host.addEventListener("focusin", on);
    host.addEventListener("focusout", blur);
    return () => {
      host.removeEventListener("pointerenter", on);
      host.removeEventListener("pointerleave", off);
      host.removeEventListener("focusin", on);
      host.removeEventListener("focusout", blur);
    };
  }, [ref]);

  return engaged;
}

/** Whether the element is near the viewport; scenes stop rendering when it is not. */
export function useInView(ref: RefObject<Element | null>, rootMargin = "120px", threshold = 0) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(threshold > 0 ? entry.intersectionRatio >= threshold : entry.isIntersecting),
      { rootMargin, threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootMargin, threshold]);

  return inView;
}
