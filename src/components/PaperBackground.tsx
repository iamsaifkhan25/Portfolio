import styles from "./SiteShell.module.css";

// The page is a sheet of paper: a warm base, soft light falling from the top,
// darker edges, and a fine fibre grain. No moving colour fields.
export default function PaperBackground() {
  return <div className={styles.paper} aria-hidden="true" />;
}
