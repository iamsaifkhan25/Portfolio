import styles from "./SiteShell.module.css";

// Slow-moving colour fields behind every page. The glass surfaces blur and
// saturate whatever sits behind them, so this layer is what makes them read as
// glass rather than flat panels.
export default function BackgroundOrbs() {
  return (
    <div className={styles.ambient} aria-hidden="true">
      <span className={`${styles.orb} ${styles.orbIndigo}`} />
      <span className={`${styles.orb} ${styles.orbViolet}`} />
      <span className={`${styles.orb} ${styles.orbAmber}`} />
      <span className={`${styles.orb} ${styles.orbTeal}`} />
    </div>
  );
}
