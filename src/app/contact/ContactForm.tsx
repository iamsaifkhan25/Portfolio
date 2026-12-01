"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { contactLimits, submitContact, type ContactInput } from "@/lib/contact";
import { contact } from "@/lib/site";
import styles from "./page.module.css";

type Status = "idle" | "sending" | "sent" | "invalid" | "failed";

const emptyForm: ContactInput = { name: "", email: "", message: "", "bot-field": "" };

export default function ContactForm() {
  const [fields, setFields] = useState(emptyForm);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  // Blocks a second submit that arrives before React re-renders the disabled button.
  const submitting = useRef(false);
  const retrying = useRef(false);
  const failureHeading = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);

  // Move focus to whatever replaced the control the visitor just used.
  useEffect(() => {
    if (status === "failed") failureHeading.current?.focus();
    if (status === "idle" && retrying.current) {
      retrying.current = false;
      nameInput.current?.focus();
    }
  }, [status]);

  function update(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setFields((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setStatus("sending");
    try {
      const result = await submitContact(fields);
      if (result.status === "sent") setFields(emptyForm);
      if (result.status === "invalid") setError(result.error);
      setStatus(result.status);
    } finally {
      submitting.current = false;
    }
  }

  function retry() {
    // Entries are kept in state, so the visitor can resend without retyping.
    retrying.current = true;
    setStatus("idle");
  }

  const sending = status === "sending";

  return (
    <div className={`glass-panel ${styles.formSurface}`}>
      <div aria-live="polite" aria-atomic="true" role="status" className={styles.status}>
        {sending && <p>Sending your message...</p>}
        {status === "sent" && <p>Thanks for reaching out! Your message has been sent.</p>}
        {status === "invalid" && <p>{error}</p>}
        {status === "failed" && <p>Your message didn&apos;t go through. You can try again or email me directly.</p>}
      </div>

      {status === "failed" ? (
        <div className={styles.failure}>
          <h3 ref={failureHeading} tabIndex={-1} className="type-section font-display-serif">Email me instead</h3>
          <p className="type-body">Your message is still here if you&apos;d like to try again.</p>
          <div className={styles.fallbackActions}>
            <a href={`mailto:${contact.email}`} className={`glass-btn-primary ${styles.emailAction}`}>Email Saif</a>
            <button type="button" onClick={retry} className={`glass-btn ${styles.submit}`}>Try again</button>
          </div>
          <p className="type-metadata">Opens your email app.</p>
        </div>
      ) : (
        <form name="portfolio-contact" method="POST" onSubmit={handleSubmit} className={styles.form} aria-labelledby="message-title" aria-busy={sending}>
          <input type="hidden" name="form-name" value="portfolio-contact" />
          {/* Honeypot: hidden from people, filled in by bots; Netlify discards those submissions. */}
          <div hidden aria-hidden="true">
            <label htmlFor="bot-field">Leave this field empty</label>
            <input type="text" id="bot-field" name="bot-field" tabIndex={-1} autoComplete="off" value={fields["bot-field"]} onChange={update} />
          </div>
          <div className={styles.field}>
            <label htmlFor="name">Your name <span className="type-metadata">(required)</span></label>
            <input
              ref={nameInput} type="text" id="name" name="name" autoComplete="name" placeholder="e.g. Alex Morgan"
              maxLength={contactLimits.name} value={fields.name} onChange={update}
              className={`glass-input ${styles.control}`} disabled={sending} required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="email">Email address <span className="type-metadata">(required)</span></label>
            <input
              type="email" id="email" name="email" autoComplete="email" placeholder="you@example.com"
              maxLength={contactLimits.email} value={fields.email} onChange={update}
              className={`glass-input ${styles.control}`} disabled={sending} required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="message">Your message <span className="type-metadata">(required)</span></label>
            <textarea
              id="message" name="message" rows={5}
              placeholder="A project, an opportunity, or just a question. Tell me a little about it."
              maxLength={contactLimits.message} value={fields.message} onChange={update}
              className={`glass-input ${styles.control}`} disabled={sending} required
            />
          </div>
          <button type="submit" disabled={sending} className={`glass-btn-primary ${styles.submit}`}>
            {sending ? "Sending your message..." : "Send Message"}
          </button>
        </form>
      )}

      {status !== "failed" && (
        <p className="type-metadata">
          You can also <a href={`mailto:${contact.email}`} className={styles.textLink}>email me directly</a>.
        </p>
      )}
    </div>
  );
}
