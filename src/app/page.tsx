import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import { projects } from "@/data/projects";
import FeaturedProjects from "@/components/FeaturedProjects";
import HeroStage from "@/components/hero/HeroStage";
import styles from "./page.module.css";

const featuredIds = ["open-study-deck", "css-frosting", "echoscape-labs"];
const featured = featuredIds
  .map((id) => projects.find((project) => project.id === id))
  .filter((project) => project !== undefined);
const ordered = [...projects].sort((a, b) => a.order - b.order);
const nowBuilding = ordered.find((project) => project.status === "in-development");
// One crystal per project: adding a project to the data adds a crystal.
const orbit = ordered.map(({ id, title }) => ({ id, title }));

const notes = [
  {
    id: "background",
    title: "Where I Started",
    body: "My background is in partner operations, but over time I've found myself drawn more and more toward building things of my own.",
  },
  {
    id: "learning",
    title: "Learning as I Go",
    body: "I'm still learning. Some projects work out beautifully, others teach me what not to do, and there's usually another idea waiting before I've finished the last one.",
  },
  {
    id: "workflow",
    title: "How I Work",
    body: "I use AI coding tools as part of how I work. They help me explore, prototype, and tackle things I couldn't have built as quickly on my own. But I still have to understand what I'm making, make decisions, test the results, and figure out what to fix when something breaks.",
  },
];

export default function Home() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-heading">
        <div className={styles.introduction}>
          <p className={`glass-panel ${styles.chip}`}>
            <span className={styles.dot} aria-hidden="true" />
            Building &amp; Learning
          </p>
          <p className={styles.name}>Saif Khan</p>
          <h1 id="home-heading" className={`type-display ${styles.headline}`}>
            I build things I&apos;m <em className="accent-serif">curious</em> about.
          </h1>
          <p className={`type-intro ${styles.lead}`}>
            Web tools, interactive experiences, and little experiments.
          </p>
          <div className={styles.actions}>
            <Link href="/projects" className="glass-btn-primary">
              Explore Projects
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/resume" className="glass-btn">
              View Resume
              <FileText size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className={styles.visual}>
          <HeroStage projects={orbit} />
          {nowBuilding ? (
            <p className={`glass-panel ${styles.now}`}>
              <span className={styles.pulse} aria-hidden="true" />
              <span>
                <strong>Now building · {nowBuilding.title}</strong>
                <span>Each crystal in orbit is one of my {projects.length} projects. Pick one to open it.</span>
              </span>
            </p>
          ) : null}
        </div>
      </section>

      <section className={styles.work} aria-labelledby="work-heading">
        <div className={styles.sectionHeading}>
          <div>
            <p className="type-eyebrow">Selected work</p>
            <h2 id="work-heading" className="type-section">Things that made it out of my head</h2>
          </div>
          <Link href="/projects" className={styles.allLink}>
            All {projects.length} projects
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <FeaturedProjects projects={featured} />
      </section>

      <section className={styles.notes} aria-label="About me">
        {notes.map((note, index) => (
          <article key={note.id} className={`glass-panel ${styles.note}`} aria-labelledby={`${note.id}-heading`}>
            <span className={styles.noteNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <h2 id={`${note.id}-heading`}>{note.title}</h2>
            <p>{note.body}</p>
          </article>
        ))}
      </section>

      <section className={`glass-panel ${styles.closing}`} aria-label="Explore the collection">
        <p>
          This is a collection of what I&apos;ve built, what I&apos;m learning, and what I&apos;m working on{" "}
          <em className="accent-serif">next</em>.
        </p>
        <Link href="/projects" className="glass-btn-primary">
          Explore Projects
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
