import assert from "node:assert/strict";
import { test } from "node:test";
import { fileExists, loadModule } from "./load.mjs";

const { projects, projectStatusLabels } = loadModule("src/data/projects.ts");

test("project ids and display order are unique", () => {
  assert.equal(new Set(projects.map((p) => p.id)).size, projects.length);
  assert.equal(new Set(projects.map((p) => p.order)).size, projects.length);
});

test("every project has a known status and a complete case study", () => {
  for (const project of projects) {
    assert.ok(projectStatusLabels[project.status], `${project.id} status`);
    for (const section of ["story", "features", "implementation", "decisions", "results"]) {
      assert.ok(project.caseStudy[section].length > 0, `${project.id} caseStudy.${section}`);
    }
  }
});

test("every image exists in public/ and has alt text and dimensions", () => {
  for (const project of projects) {
    const images = [project.coverImage, ...(project.screenshots ?? []), ...(project.previousVersion?.screenshots ?? [])];
    for (const image of images.filter(Boolean)) {
      assert.ok(fileExists(`public${image.src}`), `missing public${image.src}`);
      assert.ok(image.alt.trim(), `${image.src} alt`);
      assert.ok(image.width > 0 && image.height > 0, `${image.src} size`);
    }
  }
});

test("every video exists in public/ and has a description and dimensions", () => {
  for (const project of projects) {
    for (const video of project.videos ?? []) {
      assert.ok(fileExists(`public${video.src}`), `missing public${video.src}`);
      if (video.poster) assert.ok(fileExists(`public${video.poster}`), `missing public${video.poster}`);
      assert.ok(video.alt.trim(), `${video.src} alt`);
      assert.ok(video.width > 0 && video.height > 0, `${video.src} size`);
    }
  }
});
