// Loads a project .ts/.tsx file for node:test without a bundler: the source is
// transpiled with TypeScript and evaluated with a small require() that resolves
// the "@/" alias, relative imports, and CSS modules (as empty objects).
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInThisContext } from "node:vm";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const nodeRequire = createRequire(import.meta.url);

export const readSource = (file) => readFileSync(path.join(root, file), "utf8");
export const fileExists = (file) => existsSync(path.join(root, file));

function resolve(fromFile, specifier) {
  const base = specifier.startsWith("@/")
    ? path.join("src", specifier.slice(2))
    : path.join(path.dirname(fromFile), specifier);
  const match = [".ts", ".tsx"].map((ext) => base + ext).find(fileExists);
  if (!match) throw new Error(`Cannot resolve ${specifier} from ${fromFile}`);
  return match;
}

export function loadModule(file, { env = {} } = {}, cache = new Map()) {
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const { outputText } = ts.transpileModule(readSource(file), {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  const require = (specifier) => {
    if (specifier.endsWith(".css")) return { __esModule: true, default: {} };
    if (specifier.startsWith("@/") || specifier.startsWith(".")) {
      return loadModule(resolve(file, specifier), { env }, cache);
    }
    return nodeRequire(specifier);
  };
  runInThisContext(`(function (exports, require, process) {${outputText}\n})`, { filename: file })(
    exports,
    require,
    { env },
  );
  return exports;
}
