// Geometry and animation helpers for ProjectDetailDialog's "card expands into
// the dialog" transition (a FLIP-style animation):
//
// 1. The dialog opens full size immediately.
// 2. previewFrame() computes a transform that shrinks it back onto the card the
//    visitor clicked; animating from that frame to `expandedFrame` makes the
//    card appear to grow into the dialog.
// 3. previewSnapshot() lays a copy of the card on top and fades it out, so the
//    start of the animation looks like the card rather than a squashed dialog.
//
// Closing plays the same frames in reverse. Every step falls back to a simple
// fade when the card is off-screen, too small, or motion is reduced.
import styles from "./ProjectShowcase.module.css";

export const duration = 420;
export const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
export const expandedFrame = { transform: "none", borderRadius: "0px", opacity: 1, clipPath: "inset(0% 0% 0% 0%)" };

// The part of the card that is actually on screen. Cards inside a horizontally
// scrolling row can be partly clipped by that row.
export function visiblePreviewRect(origin: HTMLElement, rect: DOMRect) {
  const row = origin.closest<HTMLElement>(`.${styles.projectRow}`);
  const clip = row && getComputedStyle(row).overflowX === "auto" ? row.getBoundingClientRect() : null;
  const left = Math.max(0, rect.left, clip?.left ?? 0);
  const top = Math.max(0, rect.top, clip?.top ?? 0);
  const right = Math.min(window.innerWidth, rect.right, clip?.right ?? window.innerWidth);
  const bottom = Math.min(window.innerHeight, rect.bottom, clip?.bottom ?? window.innerHeight);
  return { left, top, right, bottom, visible: origin.isConnected && right > left && bottom > top };
}

function canMorph(dialog: HTMLDialogElement, origin: HTMLElement, rect: DOMRect) {
  return [rect.left, rect.top, rect.width, rect.height].every(Number.isFinite)
    && rect.width >= 24 && rect.height >= 24
    && dialog.offsetWidth > 0 && dialog.offsetHeight > 0
    && visiblePreviewRect(origin, rect).visible;
}

// The dialog is scaled down to the card's size, which would also shrink its
// corner radius. Pre-scale the card's radius so the corners match on screen.
function scaledCorners(dialog: HTMLDialogElement, origin: HTMLElement, rect: DOMRect) {
  const style = getComputedStyle(origin);
  const corners = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius];
  const pixels = (value: string, length: number) => parseFloat(value) * (value.endsWith("%") ? length / 100 : 1);
  const pairs = corners.map((corner) => {
    const [x, y = x] = corner.split(" ");
    return [pixels(x, rect.width) * dialog.offsetWidth / rect.width, pixels(y, rect.height) * dialog.offsetHeight / rect.height];
  });
  return `${pairs.map(([x]) => `${x}px`).join(" ")} / ${pairs.map(([, y]) => `${y}px`).join(" ")}`;
}

export function playAnimation(animations: Animation[], element: Element | null, frames: Keyframe[], options: KeyframeAnimationOptions) {
  if (!element?.animate) return;
  const animation = element.animate(frames, options);
  animations.push(animation);
  return animation;
}

// The keyframe that makes the full-size dialog sit exactly over the card.
export function previewFrame(dialog: HTMLDialogElement, origin: HTMLElement, target: DOMRect): Keyframe {
  if (!canMorph(dialog, origin, target)) {
    return { transform: "scale(0.97)", borderRadius: "24px", opacity: 0, clipPath: expandedFrame.clipPath };
  }
  const clip = visiblePreviewRect(origin, target);
  const inset = (edge: number, size: number) => `${(100 * edge) / size}%`;
  return {
    transform: `translate(${target.left}px, ${target.top}px) scale(${target.width / dialog.offsetWidth}, ${target.height / dialog.offsetHeight})`,
    borderRadius: scaledCorners(dialog, origin, target),
    opacity: 1,
    clipPath: `inset(${inset(clip.top - target.top, target.height)} ${inset(target.right - clip.right, target.width)} ${inset(target.bottom - clip.bottom, target.height)} ${inset(clip.left - target.left, target.width)})`,
  };
}

// A non-interactive copy of the card, scaled up to the dialog's size so it
// shrinks back to the card's exact proportions while the dialog animates.
export function previewSnapshot(dialog: HTMLDialogElement, origin: HTMLElement, rect: DOMRect) {
  if (!canMorph(dialog, origin, rect)) return null;
  const layer = document.createElement("div");
  layer.className = styles.snapshot;
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  const copy = origin.cloneNode(true) as HTMLElement;
  [copy, ...copy.querySelectorAll("[id]")].forEach((element) => element.removeAttribute("id"));
  copy.removeAttribute("aria-describedby");
  Object.assign(copy.style, {
    visibility: "visible",
    // The origin may be positioned on the page (a crystal's stand-in is
    // fixed over the crystal); in the snapshot it sits at the layer's corner.
    position: "absolute",
    left: "0",
    top: "0",
    margin: "0",
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    transformOrigin: "top left",
    transform: `scale(${dialog.offsetWidth / rect.width}, ${dialog.offsetHeight / rect.height})`,
  });
  // Cloning a canvas copies the element, not its pixels: draw them across so a
  // 3D cover still shows its scene while it grows into the dialog.
  const sources = origin.querySelectorAll("canvas");
  copy.querySelectorAll("canvas").forEach((canvas, index) => {
    const source = sources[index];
    if (!source?.width || !source.height) return;
    try {
      canvas.width = source.width;
      canvas.height = source.height;
      canvas.getContext("2d")?.drawImage(source, 0, 0);
    } catch {
      // A canvas that can't be read just stays empty in the snapshot.
    }
  });
  layer.append(copy);
  dialog.append(layer);
  return layer;
}
