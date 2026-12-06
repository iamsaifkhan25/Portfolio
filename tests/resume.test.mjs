import assert from "node:assert/strict";
import { test } from "node:test";
import { fileExists, loadModule } from "./load.mjs";

const { resumeFiles, experiences } = loadModule("src/data/resume.ts");

test("both downloadable resume files exist in public/", () => {
  for (const file of Object.values(resumeFiles)) {
    assert.ok(fileExists(`public${file.href}`), `missing public${file.href}`);
  }
});

test("every job has a role, period, and at least one bullet", () => {
  for (const job of experiences) {
    assert.ok(job.role && job.period && job.bullets.length > 0, job.role);
  }
});
