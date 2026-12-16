"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useDeferredWebGL, useInView, useReducedMotion } from "@/components/three/stage";
import { useTheme } from "@/components/useTheme";
import styles from "./HeroStage.module.css";

// three.js and the scene load only in the browser, after the page is idle.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

/**
 * The home hero object. A CSS glass orb is drawn first and stays as the
 * fallback (no WebGL, data saver, or while the scene loads); the real 3D scene
 * fades in over it once its first frame is drawn. Decorative, so hidden from
 * assistive technology.
 */
export default function HeroStage() {
  const ref = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const still = useReducedMotion();
  const load = useDeferredWebGL();
  const inView = useInView(ref);
  const [ready, setReady] = useState(false);

  return (
    <div ref={ref} className={styles.stage} data-ready={ready} aria-hidden="true">
      <div className={styles.poster}>
        <span className={styles.posterOrb} />
      </div>
      {load ? (
        <div className={styles.canvas}>
          <HeroScene theme={theme} active={inView} still={still} onReady={() => setReady(true)} />
        </div>
      ) : null}
    </div>
  );
}
