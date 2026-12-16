"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useDeferredWebGL, useInView, useReducedMotion } from "@/components/three/stage";
import { useTheme } from "@/components/useTheme";
import type { OrbitProject } from "./HeroScene";
import styles from "./HeroStage.module.css";

// three.js and the scene load only in the browser, after the page is idle.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export const projectHref = (id: string) => `/projects#${id}`;

/**
 * The home hero object: a glass orb with one crystal per project in orbit.
 * A CSS glass orb is drawn first and stays as the fallback (no WebGL, data
 * saver, or while the scene loads); the 3D scene fades in over it once its
 * first frame is drawn.
 *
 * The canvas is hidden from assistive technology. Each crystal also has an
 * ordinary link below it, so keyboard and screen reader users reach the same
 * projects; focusing a link lights up its crystal.
 */
export default function HeroStage({ projects }: { projects: readonly OrbitProject[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const theme = useTheme();
  const still = useReducedMotion();
  const load = useDeferredWebGL();
  const inView = useInView(ref);
  const [ready, setReady] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  return (
    <div className={styles.wrapper}>
      <div ref={ref} className={styles.stage} data-ready={ready} aria-hidden="true">
        <div className={styles.poster}>
          <span className={styles.posterOrb} />
        </div>
        {load ? (
          <div className={styles.canvas}>
            <HeroScene
              theme={theme}
              active={inView}
              still={still}
              onReady={() => setReady(true)}
              projects={projects}
              focusedId={focusedId}
              onOpen={(id) => router.push(projectHref(id))}
              labels={labels}
            />
          </div>
        ) : null}
        <div ref={labels} className={styles.labels} />
      </div>
      <nav aria-label="Projects in orbit" className={styles.orbitLinks}>
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                href={projectHref(project.id)}
                onFocus={() => setFocusedId(project.id)}
                onBlur={() => setFocusedId((current) => (current === project.id ? null : current))}
              >
                Open {project.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
