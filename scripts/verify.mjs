import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { planUnlock } from "./unlock.mjs";

const root = path.resolve(import.meta.dirname, "..");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === "tmp" || entry.name === ".git") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

function main() {
  const first = planUnlock({ unlockedThrough: 1, totalDays: 90 });
  assert(first.changed && first.course.unlockedThrough === 2, "unlock should advance day 1 to day 2");
  const last = planUnlock({ unlockedThrough: 90, totalDays: 90 });
  assert(!last.changed && last.day === 90, "unlock should stop at day 90");
  const course = JSON.parse(fs.readFileSync(path.join(root, "course.json"), "utf8"));
  assert(course.unlockedThrough === 1, "verify must not change course.json");

  const check = spawnSync(process.execPath, ["scripts/check-snippets.mjs"], {
    cwd: root,
    encoding: "utf8",
  });
  if (check.status !== 0) {
    console.error(check.stdout);
    console.error(check.stderr);
    process.exit(check.status ?? 1);
  }
  process.stdout.write(check.stdout);

  const build = spawnSync(process.execPath, ["scripts/build.mjs"], {
    cwd: root,
    encoding: "utf8",
  });
  if (build.status !== 0) {
    console.error(build.stdout);
    console.error(build.stderr);
    process.exit(build.status ?? 1);
  }
  process.stdout.write(build.stdout);

  const index = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const day1 = fs.readFileSync(path.join(root, "dist", "day", "01.html"), "utf8");
  const day2 = fs.readFileSync(path.join(root, "dist", "day", "02.html"), "utf8");
  assert(day1.includes("<pre>"), "day 1 should publish code");
  assert(!day2.includes("<pre>"), "day 2 should stay locked");
  assert(day2.includes("is-locked-page"), "day 2 should explain that it is locked");
  assert(index.includes("TypeScript, slowly"), "index should render");
  assert((index.match(/data-day="/g) || []).length === 90, "index should list 90 days");

  const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  const allowedEmail = "216501742+rishellijesh@users.noreply.github.com";
  const secret = /AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY|sk-[A-Za-z0-9]{20,}/;
  for (const file of walk(root)) {
    if (file.endsWith(".png") || file.endsWith(".svg")) continue;
    const text = fs.readFileSync(file, "utf8");
    const emails = text.match(email) ?? [];
    for (const found of emails) {
      const relative = path.relative(root, file);
      const allowedFile =
        relative === ".github/workflows/daily-lesson.yml" ||
        relative === "README.md" ||
        relative === "scripts/verify.mjs";
      assert(
        found === allowedEmail && allowedFile,
        `unexpected email in ${relative}: ${found}`,
      );
    }
    assert(!secret.test(text), `possible secret in ${path.relative(root, file)}`);
  }
  const built = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  assert(
    !/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(built),
    "the built site should not contain an email address",
  );

  console.log("Site build, unlock plan, and safety checks passed.");
}

main();
