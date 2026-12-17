import { setTheme } from "@/components/useTheme";
import type { Theme } from "@/lib/theme";

/** Total time for the mist to roll across the screen. Keep in sync with globals.css. */
const duration = 1200;

let running: ViewTransition | null = null;
let noise: string | null = null;

/**
 * A soft, tileable fractal noise texture used as a mask so the mist breaks up
 * into wisps instead of reading as a hard ring. Made once, on first use.
 */
function mistNoise() {
  if (noise) return noise;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return "none";
  const image = context.createImageData(size, size);
  // Random lattices that wrap at the edge, so the tile repeats seamlessly.
  const octaves = [8, 16, 32].map((cells) => ({
    cells,
    values: Array.from({ length: cells * cells }, () => Math.random()),
  }));
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let value = 0;
      let weight = 0.55;
      for (const { cells, values } of octaves) {
        const fx = (x / size) * cells;
        const fy = (y / size) * cells;
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const x1 = (x0 + 1) % cells;
        const y1 = (y0 + 1) % cells;
        const tx = smooth(fx - x0);
        const ty = smooth(fy - y0);
        const top = values[y0 * cells + x0] * (1 - tx) + values[y0 * cells + x1] * tx;
        const bottom = values[y1 * cells + x0] * (1 - tx) + values[y1 * cells + x1] * tx;
        value += (top * (1 - ty) + bottom * ty) * weight;
        weight *= 0.5;
      }
      const alpha = Math.min(1, Math.max(0, (value - 0.22) / 0.6));
      const index = (y * size + x) * 4;
      image.data[index] = 255;
      image.data[index + 1] = 255;
      image.data[index + 2] = 255;
      image.data[index + 3] = Math.round(alpha * 255);
    }
  }
  context.putImageData(image, 0, 0);
  noise = `url("${canvas.toDataURL("image/png")}")`;
  return noise;
}

/**
 * Switches theme with a wave of mist that rolls out from the toggle and
 * reveals the new theme behind its front. Falls back to an instant switch
 * where view transitions are missing or the visitor prefers reduced motion.
 */
export function switchTheme(next: Theme, origin: HTMLElement) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || typeof document.startViewTransition !== "function") {
    setTheme(next);
    return;
  }
  running?.skipTransition();

  const root = document.documentElement;
  const rect = origin.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  // The fog bank's depth scales with the distance it travels, and it stops
  // just as its slowest lobe clears the corner furthest from the button, so
  // the wave spends the whole duration crossing the screen.
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const fringe = Math.max(140, reach * 0.24);
  root.style.setProperty("--mist-x", `${x}px`);
  root.style.setProperty("--mist-y", `${y}px`);
  root.style.setProperty("--mist-fringe", `${Math.round(fringe)}px`);
  root.style.setProperty("--mist-end", `${Math.ceil((reach + fringe) / 0.82 + 24)}px`);
  root.style.setProperty("--mist-noise", mistNoise());
  root.style.setProperty("--mist-duration", `${duration}ms`);
  root.classList.add("theme-switching");

  let mist: HTMLDivElement | null = null;
  const transition = document.startViewTransition(() => {
    setTheme(next);
    // The mist only exists in the new state, so it rides above both snapshots.
    mist = document.createElement("div");
    mist.className = "theme-mist";
    mist.setAttribute("aria-hidden", "true");
    document.body.append(mist);
  });
  running = transition;

  transition.finished.finally(() => {
    mist?.remove();
    if (running !== transition) return;
    running = null;
    root.classList.remove("theme-switching");
    for (const name of ["--mist-x", "--mist-y", "--mist-fringe", "--mist-end", "--mist-duration"]) root.style.removeProperty(name);
  });
}
