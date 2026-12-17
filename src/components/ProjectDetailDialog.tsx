"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { LazyImage } from "@/components/LazyMedia";
import ProjectDetail from "@/components/ProjectDetail";
import type { Project } from "@/data/projects";
import {
  duration,
  easing,
  expandedFrame,
  openingMotion,
  playAnimation,
  playFrames,
  previewFrame,
  previewSnapshot,
  visiblePreviewRect,
} from "./projectDialogMotion";
import styles from "./ProjectShowcase.module.css";

interface Selection {
  project: Project;
  /** The element the dialog grows out of and shrinks back into. */
  origin: HTMLElement;
  rect: DOMRect;
  /** Where focus goes after closing, when the origin itself can't take it. */
  returnFocus?: HTMLElement;
}

// Both entry points keep the same selection and dialog lifecycle.
export function useProjectDialog() {
  const [selection, setSelection] = useState<Selection | null>(null);

  const openProject = useCallback((project: Project, origin: HTMLElement, returnFocus?: HTMLElement) => {
    const rect = origin.getBoundingClientRect();
    setSelection((current) => current ?? { project, origin, rect, returnFocus });
  }, []);

  return { selection, openProject, closeProject: () => setSelection(null) };
}

// Uses the native <dialog> element: showModal() makes the rest of the page inert
// and Escape fires onCancel, so no manual focus trap is needed.
export default function ProjectDetailDialog({ selection, onClosed }: { selection: Selection; onClosed: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const animations = useRef<Animation[]>([]);
  const snapshot = useRef<HTMLDivElement | null>(null);
  const closing = useRef(false);
  const disposed = useRef(false);
  const { project, origin, rect, returnFocus } = selection;

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const body = document.body;
    const root = document.documentElement;
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const originRow = origin.closest<HTMLElement>(`.${styles.projectRow}`);
    const rowScrollLeft = originRow?.scrollLeft ?? 0;
    const properties = ["position", "top", "left", "width", "overflow", "padding-right"] as const;
    const originalStyles = properties.map((property) => [property, body.style.getPropertyValue(property), body.style.getPropertyPriority(property)]);
    const originalOverflow = root.style.overflow;
    const gutter = window.innerWidth - root.clientWidth;
    const padding = parseFloat(getComputedStyle(body).paddingRight) || 0;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    disposed.current = false;

    // Keep the layout width and originating button in place, including on iOS.
    body.style.position = "fixed";
    body.style.top = `${-scrollY}px`;
    body.style.left = `${-scrollX}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";
    body.style.paddingRight = `${padding + gutter}px`;
    root.style.overflow = "hidden";
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });

    if (!motion.matches && typeof dialog.animate === "function") {
      const opening = openingMotion(rect);
      snapshot.current = previewSnapshot(dialog, origin, rect);
      playAnimation(animations.current, snapshot.current, [{ opacity: 1 }, { opacity: 0 }], { duration: opening.snapshotFade, fill: "forwards", easing: opening.easing });
      playFrames(animations.current, dialog, previewFrame(dialog, origin, rect), expandedFrame, { duration: opening.duration, easing: opening.easing });
      playAnimation(animations.current, dialog.querySelector(`.${styles.heroImage}`), [
        { transform: "translateY(36px)", opacity: 0.65 },
        { transform: "translateY(0)", opacity: 1 },
      ], { duration: opening.duration, easing: opening.easing });
      playAnimation(animations.current, dialog.querySelector(`.${styles.detail}`), [
        { opacity: 0, transform: "translateY(20px)" },
        { opacity: 1, transform: "none" },
      ], { duration: 300, delay: opening.duration - 320, fill: "backwards", easing });
    }

    const finishAnimations = () => animations.current.forEach((animation) => {
      if (animation.playState === "running") animation.finish();
    });
    const onMotionChange = () => { if (motion.matches) finishAnimations(); };
    // A real layout change (rotating the phone, resizing the window) would
    // leave the frames pointing at the wrong place, so jump to the end. Height
    // alone is ignored: on phones, locking the page's scroll shows or hides
    // the browser's toolbar, which fires resize as the dialog starts and used
    // to make it snap open.
    const openWidth = window.innerWidth;
    const onResize = () => { if (window.innerWidth !== openWidth) finishAnimations(); };
    motion.addEventListener("change", onMotionChange);
    window.addEventListener("resize", onResize);

    return () => {
      disposed.current = true;
      animations.current.forEach((animation) => animation.cancel());
      animations.current = [];
      snapshot.current?.remove();
      motion.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", onResize);
      dialog.close();
      originalStyles.forEach(([property, value, priority]) => body.style.setProperty(property, value, priority));
      root.style.overflow = originalOverflow;
      const originalBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(scrollX, scrollY);
      root.style.scrollBehavior = originalBehavior;
      // Native dialog focus restoration can also scroll an overflow row. Restore
      // its offset explicitly after React makes the original trigger visible.
      queueMicrotask(() => {
        if (!origin.isConnected) return;
        (returnFocus?.isConnected ? returnFocus : origin).focus({ preventScroll: true });
        originRow?.scrollTo({ left: rowScrollLeft, behavior: "instant" });
        // A viewport change may have moved the project into a different row.
        if (!visiblePreviewRect(origin, origin.getBoundingClientRect()).visible) {
          origin.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
        }
      });
    };
  }, [origin, rect, returnFocus]);

  async function close() {
    if (closing.current) return;
    closing.current = true;
    const dialog = dialogRef.current!;
    // Capture the in-flight frame so Escape during opening reverses without a jump.
    const computed = getComputedStyle(dialog);
    const currentFrame = {
      transform: computed.transform,
      borderRadius: computed.borderRadius,
      opacity: computed.opacity,
      clipPath: computed.clipPath === "none" ? expandedFrame.clipPath : computed.clipPath,
    };
    const snapshotOpacity = snapshot.current ? getComputedStyle(snapshot.current).opacity : "0";
    dialog.getAnimations?.().forEach((animation) => animation.cancel());
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && typeof dialog.animate === "function") {
      const target = origin.getBoundingClientRect();
      snapshot.current?.remove();
      snapshot.current = previewSnapshot(dialog, origin, target);
      playAnimation(animations.current, snapshot.current, [{ opacity: snapshotOpacity }, { opacity: 1 }], { duration: 240, delay: 180, fill: "both", easing });
      const animation = playFrames(animations.current, dialog, currentFrame, previewFrame(dialog, origin, target), { duration, easing, fill: "forwards" });
      playAnimation(animations.current, scrollRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" });
      if (animation) await animation.finished.catch(() => {});
    }
    if (!disposed.current) onClosed();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={`${project.id}-detail-title`}
      onCancel={(event) => { event.preventDefault(); void close(); }}
    >
      <button ref={closeRef} type="button" className={styles.close} aria-label={`Close ${project.title}`} onClick={() => void close()}>
        <X size={24} aria-hidden="true" />
      </button>
      <div ref={scrollRef} className={styles.scrollArea} tabIndex={0} role="region" aria-label={`${project.title} project details`}>
        {project.coverImage ? (
          <figure className={styles.hero}>
            <LazyImage image={project.coverImage} sizes="(max-width: 1200px) 100vw, 1100px" eager className={styles.heroImage} />
            <figcaption>
              {project.coverImage.caption}
              <a
                href={project.coverImage.src}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open screenshot: ${project.coverImage.alt} (opens in a new tab)`}
              >
                Open full-resolution screenshot (new tab)
              </a>
            </figcaption>
          </figure>
        ) : <div className={styles.noCover} aria-hidden="true" />}
        <ProjectDetail project={project} />
      </div>
    </dialog>
  );
}
