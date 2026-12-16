"use client";

import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import ProjectCover, { hasCoverScene } from "@/components/covers/ProjectCover";
import { projectStatusLabels, type Project } from "@/data/projects";
import styles from "./ProjectShowcase.module.css";

// EchoScape turns music into immersive audio-reactive 3D experiences, so its card is drawn as a window into one.
const worldProjects = new Set(["echoscape-labs"]);
const maxTilt = 9;

function resetTilt(element: HTMLElement) {
  element.style.setProperty("--rx", "0deg");
  element.style.setProperty("--ry", "0deg");
  element.style.setProperty("--glare", "0");
}

export default function ProjectCapsule({
  project,
  active,
  onOpen,
  allowWide = false,
}: {
  project: Project;
  active: boolean;
  onOpen: (project: Project, origin: HTMLButtonElement) => void;
  /** Lets a world project span the full grid row (desktop collection only). */
  allowWide?: boolean;
}) {
  const gesture = useRef({ pointerId: -1, x: 0, y: 0, moved: false, row: null as HTMLElement | null, scrollLeft: 0, scrollY: 0 });
  const world = worldProjects.has(project.id);
  const wide = allowWide && world;

  function trackPointer(event: PointerEvent<HTMLButtonElement>) {
    const start = gesture.current;
    if (start.pointerId === event.pointerId && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) start.moved = true;
  }

  // Mouse and pen tilt the card's layers in 3D; touch keeps native scrolling.
  function tilt(event: PointerEvent<HTMLButtonElement>) {
    trackPointer(event);
    if (event.pointerType === "touch") return;
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const strength = wide ? maxTilt * 0.45 : maxTilt;
    element.style.setProperty("--rx", `${((0.5 - y) * strength).toFixed(2)}deg`);
    element.style.setProperty("--ry", `${((x - 0.5) * strength).toFixed(2)}deg`);
    element.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    element.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    element.style.setProperty("--glare", "1");
  }

  const cover = project.coverImage;

  return (
    <article className={styles.capsuleSlot} data-world={world || undefined} data-wide={wide || undefined}>
      <button
        type="button"
        className={styles.capsule}
        data-project-id={project.id}
        style={{ visibility: active ? "hidden" : undefined }}
        aria-haspopup="dialog"
        aria-label={`Explore ${project.title}: ${projectStatusLabels[project.status]}`}
        aria-describedby={`${project.id}-summary`}
        onPointerDown={(event) => {
          const row = event.currentTarget.closest<HTMLElement>(`.${styles.projectRow}`);
          gesture.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false, row, scrollLeft: row?.scrollLeft ?? 0, scrollY: window.scrollY };
        }}
        onPointerMove={tilt}
        onPointerUp={trackPointer}
        onPointerLeave={(event) => resetTilt(event.currentTarget)}
        onPointerCancel={(event) => { gesture.current.moved = true; resetTilt(event.currentTarget); }}
        onClick={(event) => {
          const start = gesture.current;
          // Native scrolling stays in charge; suppress only a click after a pan.
          if (event.detail !== 0 && (start.moved || Math.abs((start.row?.scrollLeft ?? 0) - start.scrollLeft) > 8 || Math.abs(window.scrollY - start.scrollY) > 8)) return;
          resetTilt(event.currentTarget);
          onOpen(project, event.currentTarget);
        }}
      >
        <span className={styles.tilt}>
          <span className={styles.glassLayer} aria-hidden="true" />
          <span className={styles.preview}>
            {cover ? (
              <Image
                src={cover.src}
                alt={cover.alt}
                width={cover.width}
                height={cover.height}
                sizes={wide ? "(max-width: 767px) 100vw, 640px" : "(max-width: 767px) 100vw, 480px"}
                loading={project.order <= 3 ? "eager" : "lazy"}
                className={styles.previewImage}
              />
            ) : hasCoverScene(project.id) ? (
              <ProjectCover projectId={project.id} />
            ) : (
              <span className={styles.typographicCover} aria-hidden="true">
                <span className={styles.coverNumber}>{String(project.order).padStart(2, "0")}</span>
                <span>{project.category}</span>
              </span>
            )}
          </span>
          <span className={styles.capsuleInfo}>
            {world ? <span className={styles.worldBadge}>Sound into worlds</span> : null}
            <span className={styles.category}>{project.category}</span>
            <span className={styles.capsuleTitle}>{project.title}</span>
            <span id={`${project.id}-summary`} className={styles.summary}>{project.subtitle ?? project.summary}</span>
            <span className={styles.capsuleFooter}>
              <span className={styles.status} data-status={project.status}>
                {projectStatusLabels[project.status]}
              </span>
              <span className={styles.explore}>{world ? "Step inside" : "Explore"} <ArrowUpRight size={18} aria-hidden="true" /></span>
            </span>
          </span>
          <span className={styles.sheen} aria-hidden="true" />
        </span>
      </button>
    </article>
  );
}
