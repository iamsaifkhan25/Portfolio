import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { education, experiences, headline, languages, resumeFiles, skillGroups, summary } from "@/data/resume";
import styles from "./page.module.css";

export const metadata = pageMetadata(
  "Resume",
  "Saif Khan's resume: AI engineering skills, projects, experience, and education, with PDF and Word downloads.",
  "/resume",
);

export default function ResumePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.introduction}>
          <h1 className="type-page-title font-display-serif">Resume &amp; Experience</h1>
          <p className="type-intro">{headline}</p>
        </div>
        <div className={styles.downloads}>
          <a href={resumeFiles.pdf.href} download={resumeFiles.pdf.download} className={`glass-btn-primary ${styles.download}`}>
            Download PDF
          </a>
          <a href={resumeFiles.docx.href} download={resumeFiles.docx.download} className={`glass-btn ${styles.download}`}>
            Word (.docx)
          </a>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="summary-title">
        <h2 id="summary-title" className="type-section font-display-serif">Professional Summary</h2>
        <p className={`type-body ${styles.prose}`}>{summary}</p>
      </section>

      <section className={styles.section} aria-labelledby="skills-title">
        <h2 id="skills-title" className="type-section font-display-serif">Technical Skills</h2>
        <dl className={styles.rows}>
          {skillGroups.map((group) => (
            <div key={group.label} className={styles.row}>
              <dt className="type-metadata">{group.label}</dt>
              <dd className={`type-body ${styles.prose}`}>{group.items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="projects-title">
        <h2 id="projects-title" className="type-section font-display-serif">Projects</h2>
        <p className={`type-body ${styles.prose}`}>
          Support Reply Checker, HackerRank Orchestrate (October and December 2026), Open Study Deck, and CSS Frosting each have a
          full case study, with screenshots, decisions, and limitations, on the{" "}
          <Link href="/projects" className={styles.textLink}>Projects page</Link>.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="experience-title">
        <h2 id="experience-title" className="type-section font-display-serif">Professional Experience</h2>
        <ol className={styles.rows}>
          {experiences.map((job) => (
            <li key={job.role} className={styles.row}>
              <p className="type-metadata">{job.period}</p>
              <div className={styles.entry}>
                <h3 className={styles.entryTitle}>{job.role}</h3>
                <p className={styles.employer}>{job.company}</p>
                <ul className={`type-body ${styles.bullets}`}>
                  {job.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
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
            <li key={item.degree} className={styles.row}>
              <p className="type-metadata">{item.period}</p>
              <div className={styles.entry}>
                <h3 className={styles.entryTitle}>{item.degree}</h3>
                <p className={styles.employer}>{item.institution}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="languages-title">
        <h2 id="languages-title" className="type-section font-display-serif">Languages</h2>
        <p className="type-body">{languages}</p>
      </section>
    </div>
  );
}
