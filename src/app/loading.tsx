import styles from "./loading.module.css";

/**
 * Shown while a page's content is on its way after a navigation, so a slow
 * connection sees placeholders in the page's shape rather than a half page.
 */
export default function Loading() {
  return (
    <div className={styles.page} role="status" aria-label="Loading page">
      <span className={`skeleton ${styles.eyebrow}`} />
      <span className={`skeleton ${styles.title}`} />
      <span className={`skeleton ${styles.line}`} />
      <span className={`skeleton ${styles.line} ${styles.short}`} />
      <div className={styles.cards}>
        <span className={`skeleton ${styles.card}`} />
        <span className={`skeleton ${styles.card}`} />
        <span className={`skeleton ${styles.card}`} />
      </div>
    </div>
  );
}
