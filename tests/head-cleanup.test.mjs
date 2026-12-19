import assert from "node:assert/strict";
import { test } from "node:test";
import { loadModule } from "./load.mjs";

const { headCleanupScript } = loadModule("src/lib/headCleanup.ts");

// A minimal <head> with linked child nodes, enough for the script's DOM walk.
function fakeHead(children) {
  const head = {
    get firstChild() { return children[0] ?? null; },
    removeChild(node) { children.splice(children.indexOf(node), 1); },
    get names() { return children.map((n) => n.name); },
  };
  for (const node of children) {
    Object.defineProperty(node, "nextSibling", { get: () => children[children.indexOf(node) + 1] ?? null });
  }
  return head;
}

const element = (name) => ({ name, nodeType: 1 });
const text = (name, nodeValue) => ({ name, nodeType: 3, nodeValue });
const comment = (name) => ({ name, nodeType: 8, nodeValue: " This site is hosted on Netlify. " });

function run(head) {
  new Function("document", headCleanupScript)({ head });
}

test("removes the line break and comment Netlify injects into <head>", () => {
  const head = fakeHead([
    element("meta charset"),
    text("newline", "\n"),
    comment("netlify comment"),
    element("meta viewport"),
    element("cleanup script"),
  ]);
  run(head);
  assert.deepEqual(head.names, ["meta charset", "meta viewport", "cleanup script"]);
});

test("keeps elements and non-whitespace text in <head>", () => {
  const head = fakeHead([element("meta charset"), text("real text", "x"), element("title")]);
  run(head);
  assert.deepEqual(head.names, ["meta charset", "real text", "title"]);
});

test("does nothing when <head> is missing", () => {
  assert.doesNotThrow(() => new Function("document", headCleanupScript)({ head: null }));
});
