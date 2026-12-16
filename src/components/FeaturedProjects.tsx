"use client";

import ProjectCapsule from "@/components/ProjectCapsule";
import ProjectDetailDialog, { useProjectDialog } from "@/components/ProjectDetailDialog";
import type { Project } from "@/data/projects";
import styles from "./ProjectShowcase.module.css";

// The home page's selected work: the same cards and dialog as /projects.
export default function FeaturedProjects({ projects }: { projects: readonly Project[] }) {
  const { selection, openProject, closeProject } = useProjectDialog();

  return (
    <>
      <div className={styles.featuredGrid}>
        {projects.map((project) => (
          <ProjectCapsule
            key={project.id}
            project={project}
            active={selection?.project.id === project.id}
            onOpen={openProject}
          />
        ))}
      </div>
      {selection ? <ProjectDetailDialog key={selection.project.id} selection={selection} onClosed={closeProject} /> : null}
    </>
  );
}
