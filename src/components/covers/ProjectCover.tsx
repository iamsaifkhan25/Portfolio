"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useDeferredWebGL, useInView, useReducedMotion } from "@/components/three/stage";
import { useTheme } from "@/components/useTheme";
import type { CoverVariant } from "./CoverScene";
import styles from "../ProjectShowcase.module.css";

const CoverScene = dynamic(() => import("./CoverScene"), { ssr: false });

// Projects without a screenshot get a small 3D scene that stands for the idea.
const coverScenes: Record<string, CoverVariant> = {
  jarvis: "orbit",
  "support-reply-checker": "documents",
  "ghost-data": "blocks",
};

export const hasCoverScene = (projectId: string) => projectId in coverScenes;

export default function ProjectCover({ projectId }: { projectId: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const theme = useTheme();
  const still = useReducedMotion();
  const load = useDeferredWebGL();
  const inView = useInView(ref, "200px");
  const [ready, setReady] = useState(false);

  return (
    <span ref={ref} className={styles.coverStage} data-ready={ready} aria-hidden="true">
      <span className={styles.coverPoster}>
        <span className={styles.coverPosterOrb} />
      </span>
      {load ? (
        <span className={styles.coverCanvas}>
          <CoverScene variant={coverScenes[projectId]} theme={theme} active={inView} still={still} onReady={() => setReady(true)} />
        </span>
      ) : null}
    </span>
  );
}
