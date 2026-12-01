import Link from "next/link";
import styles from "./page.module.css";
import { pageMetadata } from "@/lib/site";
import { education, experiences, skills } from "@/data/resume";

export const metadata = pageMetadata(
  "Resume",
  "Saif Khan's experience, education, competencies, and downloadable resume.",
  "/resume",
);

export default function ResumePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.introduction}>
          <h1 className="type-page-title font-display-serif">Resume &amp; Experience</h1>
          <p className="type-intro">Traditional career background and academic credentials.</p>
        </div>
        <a href="/Saif%20Resume.pdf" download="Saif Khan Resume.pdf" className={`glass-btn ${styles.download}`}>
          Download PDF Resume
        </a>
      </header>
      <section className={styles.section} aria-labelledby="building-title">
        <h2 id="building-title" className="type-section font-display-serif">What I&apos;m Building Toward</h2>
        <p className={`type-body ${styles.prose}`}>
          My background is in partner operations, and I&apos;m learning by building projects of my own.
          I use AI coding tools to explore ideas and prototype, while taking responsibility for
          decisions, testing, and iteration. The{" "}
          <Link href="/projects" className={styles.textLink}>Projects page</Link>{" "}
          shows some of that work.
        </p>
      </section>
      <section className={styles.section} aria-labelledby="experience-title">
        <h2 id="experience-title" className="type-section font-display-serif">Professional Experience</h2>
        <ol className={styles.rows}>
          {experiences.map((exp) => (
            <li key={exp.role} className={styles.row}>
              <p className="type-metadata">{exp.period}</p>
              <div className={styles.entry}>
                <h3 className={styles.entryTitle}>{exp.role}</h3>
                <p className={styles.employer}>{exp.company}</p>
                <p className={`type-body ${styles.prose}`}>{exp.description}</p>
                <ul className={styles.highlights} aria-label="Areas of work">
                  {exp.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className={styles.section} aria-labelledby="education-title">
        <h2 id="education-title" className="type-section font-display-serif">Education</h2>
        <ul className={styles.rows}>
          {education.map((item) => (
            <li key={item.degree} className={styles.educationRow}>
              <h3 className={styles.entryTitle}>{item.degree}</h3>
              <p className={styles.employer}>{item.institution}</p>
              <p className="type-metadata">{item.details}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className={styles.section} aria-labelledby="competencies-title">
        <h2 id="competencies-title" className="type-section font-display-serif">Core Competencies</h2>
        <ul className={`type-body ${styles.skills}`}>
          {skills.map((skill) => <li key={skill}>{skill}</li>)}
        </ul>
      </section>
    </div>
  );
}
