"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/useTheme";
import { switchTheme } from "@/components/themeTransition";
import styles from "./SiteShell.module.css";

export default function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className={styles.themeToggle}
      onClick={(event) => switchTheme(next, event.currentTarget)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      {/* Both icons stay mounted; CSS spins one out and the other in, keyed
          off <html data-theme> so the right one shows before hydration. */}
      <Sun size={18} aria-hidden="true" className={`${styles.themeIcon} ${styles.sunIcon}`} data-theme-icon="" />
      <Moon size={18} aria-hidden="true" className={`${styles.themeIcon} ${styles.moonIcon}`} data-theme-icon="" />
    </button>
  );
}
