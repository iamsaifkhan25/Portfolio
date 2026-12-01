import { contact, pageMetadata } from "@/lib/site";
import ContactForm from "./ContactForm";
import styles from "./page.module.css";

export const metadata = pageMetadata(
  "Contact",
  "Collaborate on a project, chat about agentic AI workflows, or say hello.",
  "/contact",
);

export default function ContactPage() {
  return (
    <div className={styles.page}>
      <header className={styles.introduction}>
        <h1 className="type-page-title font-display-serif">Get in Touch</h1>
        <p className="type-intro">
          Collaborate on a project, chat about agentic AI workflows, or say hello.
        </p>
      </header>

      <div className={styles.layout}>
        <section aria-labelledby="contact-details-title" className={styles.details}>
          <h2 id="contact-details-title" className="type-section font-display-serif">Contact Details</h2>
          <div className={`type-body ${styles.personalNote}`}>
            <p>I build web tools and interactive projects, and use AI workflows to explore ideas as I go.</p>
            <p>If you have a collaboration in mind or a professional opportunity to discuss, I&apos;d like to hear about it.</p>
          </div>
          <dl>
            <div className={styles.row}>
              <dt className="type-metadata">Email Me</dt>
              <dd><a href={`mailto:${contact.email}`} className={styles.contactLink}>{contact.email}</a></dd>
            </div>
            <div className={styles.row}>
              <dt className="type-metadata">Call Me</dt>
              <dd><a href={contact.phone.href} className={styles.contactLink}>{contact.phone.display}</a></dd>
            </div>
            <div className={styles.row}>
              <dt className="type-metadata">Location</dt>
              <dd className="type-body">{contact.location}</dd>
            </div>
          </dl>
          <nav aria-label="Social profiles" className={styles.social}>
            <p className="type-metadata">Elsewhere</p>
            <ul className={styles.socialLinks}>
              <li><a href={contact.github} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>GitHub</a></li>
              <li><a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>LinkedIn</a></li>
            </ul>
          </nav>
        </section>

        <section aria-labelledby="message-title" className={styles.message}>
          <h2 id="message-title" className="type-section font-display-serif">Send me a message</h2>
          <p className="type-body">Have something in mind? I&apos;d love to hear about it.</p>
          <ContactForm />
        </section>
      </div>
    </div>
  );
}
