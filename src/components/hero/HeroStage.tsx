"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import ProjectDetailDialog, { useProjectDialog } from "@/components/ProjectDetailDialog";
import { useDeferredWebGL, useInView, useReducedMotion } from "@/components/three/stage";
import { useTheme } from "@/components/useTheme";
import type { Project } from "@/data/projects";
import type { CrystalLocator } from "./HeroScene";
import styles from "./HeroStage.module.css";

// three.js and the scene load only in the browser, after the page is idle.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

const projectHref = (id: string) => `/projects#${id}`;

/**
 * The home hero object: a glass orb with one crystal per project in orbit.
 * Picking a crystal opens its project right here: the dialog grows out of the
 * crystal and shrinks back into it on close.
 *
 * The canvas is hidden from assistive technology. Each crystal also has an
 * ordinary link, so keyboard and screen reader users reach the same projects;
 * focusing a link lights up its crystal. Without JavaScript the links go to
 * the project on /projects.
 */
export default function HeroStage({ projects }: { projects: readonly Project[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLSpanElement>(null);
  const proxy = useRef<HTMLSpanElement>(null);
  const locator = useRef<CrystalLocator | null>(null);
  const links = useRef(new Map<string, HTMLAnchorElement>());
  const theme = useTheme();
  const still = useReducedMotion();
  const webgl = useDeferredWebGL();
  const inView = useInView(ref);
  const [ready, setReady] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const { selection, openProject, closeProject } = useProjectDialog();
  const orbit = useMemo(() => projects.map(({ id, title }) => ({ id, title })), [projects]);
  const onLocator = useCallback((locate: CrystalLocator) => { locator.current = locate; }, []);

  function open(id: string) {
    const project = projects.find((candidate) => candidate.id === id);
    if (!project) return;
    const link = links.current.get(id);
    const spot = ready ? locator.current?.(id) : null;
    const stand = proxy.current;
    if (spot && stand) {
      // A stand-in placed over the crystal gives the dialog its starting shape.
      Object.assign(stand.style, {
        left: `${spot.x - spot.size / 2}px`,
        top: `${spot.y - spot.size / 2}px`,
        width: `${spot.size}px`,
        height: `${spot.size}px`,
      });
      stand.style.setProperty("--crystal", spot.color);
      openProject(project, stand, link);
    } else if (poster.current) {
      // Before the scene is drawn (or without WebGL) the dialog grows from the orb.
      openProject(project, poster.current, link);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div ref={ref} className={styles.stage} data-ready={ready} data-webgl={webgl} aria-hidden="true">
        <div className={styles.poster}>
          {/* A skeleton holds the orb's place until the scene draws; the
              static orb is kept only where WebGL is unavailable. */}
          <span ref={poster} className={`${styles.posterOrb} ${webgl === "unsupported" ? "" : "skeleton"}`} />
        </div>
        {webgl === "ready" ? (
          <div className={styles.canvas}>
            <HeroScene
              theme={theme}
              active={inView}
              still={still}
              onReady={() => setReady(true)}
              projects={orbit}
              focusedId={focusedId}
              openId={selection?.project.id ?? null}
              onLocator={onLocator}
              onOpen={open}
              labels={labels}
            />
          </div>
        ) : null}
        <div ref={labels} className={styles.labels} />
      </div>
      <span ref={proxy} className={styles.crystalProxy} aria-hidden="true" />
      <nav aria-label="Projects in orbit" className={styles.orbitLinks}>
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                ref={(link) => {
                  if (link) links.current.set(project.id, link);
                  else links.current.delete(project.id);
                }}
                href={projectHref(project.id)}
                aria-haspopup="dialog"
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                  event.preventDefault();
                  open(project.id);
                }}
                // Only keyboard focus lights a crystal; focus returned after a
                // mouse close must not leave one glowing.
                onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setFocusedId(project.id); }}
                onBlur={() => setFocusedId((current) => (current === project.id ? null : current))}
              >
                Open {project.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {selection ? <ProjectDetailDialog key={selection.project.id} selection={selection} onClosed={closeProject} /> : null}
    </div>
  );
}
