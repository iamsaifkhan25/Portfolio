"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProjectImage, ProjectVideo } from "@/data/projects";
import styles from "./LazyMedia.module.css";

/**
 * Screenshots and videos only load once a project is opened. Each one holds
 * its exact space with a skeleton and fades in when its file has arrived, so a
 * slow connection never shows a half-drawn picture.
 */
export function LazyImage({
  image,
  sizes,
  eager = false,
  className,
}: {
  image: ProjectImage;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span
      className={`${styles.frame} ${loaded ? "" : "skeleton"}`}
      style={{ aspectRatio: `${image.width} / ${image.height}` }}
      data-loaded={loaded}
    >
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className={`${styles.media} ${className ?? ""}`}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </span>
  );
}

export function LazyVideo({ video, className }: { video: ProjectVideo; className?: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span
      className={`${styles.frame} ${loaded ? "" : "skeleton"}`}
      style={{ aspectRatio: `${video.width} / ${video.height}` }}
      data-loaded={loaded}
    >
      <video
        className={`${styles.media} ${className ?? ""}`}
        src={video.src}
        poster={video.poster}
        width={video.width}
        height={video.height}
        controls
        playsInline
        muted
        preload="metadata"
        aria-label={video.alt}
        onLoadedData={() => setLoaded(true)}
        onLoadedMetadata={() => { if (video.poster) setLoaded(true); }}
        onError={() => setLoaded(true)}
      />
    </span>
  );
}
