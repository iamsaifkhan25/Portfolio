"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useCanHover, useDeferredWebGL, useEngaged, useInView, useReducedMotion } from "@/components/three/stage";
import { useTheme } from "@/components/useTheme";
import type { CoverVariant } from "./CoverScene";
import styles from "../ProjectShowcase.module.css";

const CoverScene = dynamic(() => import("./CoverScene"), { ssr: false });

// Every card's cover is a small 3D scene that stands for the project, so the
// cards download no images: screenshots load only when a project is opened.
const coverScenes: Record<string, CoverVariant> = {
  jarvis: "orbit",
  "support-reply-checker": "documents",
  "ghost-data": "blocks",
  "open-study-deck": "cards",
  "css-frosting": "frost",
  "orchestrate-december-2026": "budget",
  "echoscape-labs": "rings",
};

// A project added later still gets a scene until it has one of its own.
const fallbackScenes: readonly CoverVariant[] = ["orbit", "cards", "blocks", "frost", "budget", "documents"];

function sceneFor(projectId: string): CoverVariant {
  if (projectId in coverScenes) return coverScenes[projectId];
  const hash = [...projectId].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return fallbackScenes[hash % fallbackScenes.length];
}

/**
 * Shows a loading skeleton until the scene's first frame is drawn, then fades
 * the scene in. Without WebGL (or with data saver on) a static CSS cover stays.
 *
 * A cover holds a still frame and only animates while its card is hovered or
 * focused; on touch screens, while the card is mostly on screen. A page of
 * covers animating at once kept the GPU busy for no one.
 */
export default function ProjectCover({ projectId }: { projectId: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const theme = useTheme();
  const still = useReducedMotion();
  const webgl = useDeferredWebGL();
  const inView = useInView(ref, "200px");
  const canHover = useCanHover();
  const engaged = useEngaged(ref);
  const centred = useInView(ref, "0px", 0.75);
  const animate = canHover ? engaged : centred;
  const [ready, setReady] = useState(false);

  return (
    <span ref={ref} className={styles.coverStage} data-ready={ready} aria-hidden="true">
      {webgl === "unsupported" ? (
        <span className={styles.coverPoster}>
          <span className={styles.coverPosterOrb} />
        </span>
      ) : (
        <span className={`skeleton ${styles.coverSkeleton}`} />
      )}
      {webgl === "ready" ? (
        <span className={styles.coverCanvas}>
          <CoverScene variant={sceneFor(projectId)} theme={theme} active={inView} still={still} paused={!animate} onReady={() => setReady(true)} />
        </span>
      ) : null}
    </span>
  );
}
