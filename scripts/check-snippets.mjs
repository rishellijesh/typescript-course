import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { extractFences } from "./markdown.mjs";
import { assertCurriculum, loadLessons } from "./lessons.mjs";

const root = path.resolve(import.meta.dirname, "..");
const tmp = path.join(root, "tmp", "check");
const tsc = path.join(root, "node_modules", "typescript", "lib", "tsc.js");

const compilerOptions = {
  target: "es2025",
  module: "nodenext",
  moduleResolution: "nodenext",
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  isolatedModules: true,
  moduleDetection: "force",
  types: [],
  lib: ["es2025", "dom", "dom.iterable"],
  noUncheckedSideEffectImports: true,
};

function writeSnippet(dir, code) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const files = [];
  const lines = code.split("\n");
  if (lines.some((line) => line.startsWith("// @file "))) {
    let current = null;
    for (const line of lines) {
      if (line.startsWith("// @file ")) {
        if (current) files.push(current);
        current = { name: line.slice("// @file ".length).trim(), lines: [] };
      } else if (current) {
        current.lines.push(line);
      }
    }
    if (current) files.push(current);
  } else {
    files.push({ name: "snippet.ts", lines });
  }
  if (files.length === 0) throw new Error(`empty snippet in ${dir}`);
  for (const file of files) {
    if (!file.name.endsWith(".ts")) {
      throw new Error(`${dir}: @file must end in .ts (${file.name})`);
    }
    if (file.name.includes("..") || path.isAbsolute(file.name)) {
      throw new Error(`${dir}: unsafe @file path ${file.name}`);
    }
    const destination = path.join(dir, file.name);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, `${file.lines.join("\n").replace(/\n$/, "")}\n`);
  }
  fs.writeFileSync(
    path.join(dir, "tsconfig.json"),
    `${JSON.stringify({ compilerOptions, include: ["**/*.ts", "**/*.d.ts"] }, null, 2)}\n`,
  );
  fs.writeFileSync(
    path.join(dir, "package.json"),
    `${JSON.stringify({ type: "module" }, null, 2)}\n`,
  );
}

function runTsc(dir) {
  return spawnSync(process.execPath, [tsc, "-p", dir, "--pretty", "false", "--noEmit"], {
    encoding: "utf8",
  });
}

function main() {
  if (!fs.existsSync(tsc)) {
    throw new Error("TypeScript is not installed. Run npm install.");
  }
  const lessons = loadLessons();
  assertCurriculum(lessons);
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });

  const good = [];
  const bad = [];
  for (const lesson of lessons) {
    const fences = extractFences(lesson.body).filter((fence) =>
      fence.lang === "ts" || fence.lang === "typescript" || fence.lang === "ts-error",
    );
    fences.forEach((fence, index) => {
      const id = `day-${String(lesson.day).padStart(2, "0")}-s${index + 1}`;
      const dir = path.join(tmp, fence.lang === "ts-error" ? "err" : "ok", id);
      writeSnippet(dir, fence.code);
      const record = { id, dir, day: lesson.day };
      if (fence.lang === "ts-error") bad.push(record);
      else good.push(record);
    });
  }

  const failures = [];
  for (const snippet of good) {
    const result = runTsc(snippet.dir);
    if (result.status !== 0) {
      failures.push(
        `${snippet.id} should typecheck\n${result.stdout || ""}${result.stderr || ""}`.trim(),
      );
    }
  }
  for (const snippet of bad) {
    const result = runTsc(snippet.dir);
    if (result.status === 0) {
      failures.push(`${snippet.id} is marked as an error but typechecks`);
    }
  }

  console.log(`Checked ${good.length} snippets and ${bad.length} expected errors.`);
  if (failures.length > 0) {
    console.error(failures.join("\n\n"));
    process.exit(1);
  }
}

main();
