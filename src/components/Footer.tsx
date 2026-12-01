import { contact } from "@/lib/site";
import styles from "./SiteShell.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerIdentity}>
          <p className={styles.footerName}>SAIF KHAN</p>
          <p>Building & Learning</p>
          <p>&copy; {new Date().getFullYear()} Saif Khan. All rights reserved.</p>
        </div>
        <div className={styles.footerDetails}>
          <p>{contact.location}</p>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <div className={styles.socialLinks}>
            <a href={contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub Profile">
              GitHub
            </a>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn Profile">
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
