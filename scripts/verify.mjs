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
  const unlockedThrough = Number(course.unlockedThrough);
  assert(unlockedThrough >= 1 && unlockedThrough <= 90, "unlockedThrough is out of range");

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

  const after = JSON.parse(fs.readFileSync(path.join(root, "course.json"), "utf8"));
  assert(after.unlockedThrough === unlockedThrough, "verify must not change course.json");
  const index = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const day1 = fs.readFileSync(path.join(root, "dist", "day", "01.html"), "utf8");
  const practice = fs.readFileSync(path.join(root, "dist", "practice.html"), "utf8");
  const lockedDay = String(unlockedThrough + 1).padStart(2, "0");
  const locked = fs.readFileSync(path.join(root, "dist", "day", `${lockedDay}.html`), "utf8");
  assert(day1.includes("<pre>"), "day 1 should publish code");
  assert(!locked.includes("<pre>"), `day ${unlockedThrough + 1} should stay locked`);
  assert(locked.includes("is-locked-page"), "the next lesson should explain that it is locked");
  assert(index.includes("TypeScript, slowly"), "index should render");
  assert(index.includes("assets/logo.png"), "the index should show the pixel logo");
  assert(index.includes("data-coach"), "the index should include the mascot");
  assert(index.includes("assets/mascot.png"), "the index should show the mascot image");
  assert(fs.existsSync(path.join(root, "dist", "assets", "mascot.png")), "the mascot image should be copied");
  assert(index.includes("assets/mascot-night.png"), "the index should include the night mascot");
  assert(index.includes("mascot-ts"), "Bit should wear the TypeScript badge");
  const styles = fs.readFileSync(path.join(root, "dist", "assets", "styles.css"), "utf8");
  assert(styles.includes('html[data-theme="night"] .mascot-ts'), "the night TS badge should turn yellow");
  assert(styles.includes("background: #dfa924"), "the night TS badge should use Bit's yellow");
  assert(index.includes('data-mood="happy"'), "Bit should start with the original happy face");
  assert(fs.existsSync(path.join(root, "dist", "assets", "mascot-night.png")), "the night mascot image should be copied");
  assert(fs.existsSync(path.join(root, "dist", "assets", "mascot-blink.png")), "the blink frame should be copied");
  assert(fs.existsSync(path.join(root, "dist", "assets", "mascot-wow.png")), "an expression frame should be copied");
  assert(day1.includes("data-coach"), "a lesson should include the mascot");
  assert(!index.includes("hero-logo"), "the index should not repeat the logo in the hero");
  assert(index.includes("brand-slowly"), "the brand should show slowly in its own size");
  assert(index.includes("data-theme-toggle"), "the index should include a night mode switch");
  assert(index.includes("data-margin-notes"), "the index should include background TypeScript notes");
  assert(index.includes("tsc --noEmit"), "the background notes should include a TypeScript command");
  assert(index.includes("The checker took the day off"), "the background notes should include a TypeScript joke");
  assert(fs.existsSync(path.join(root, "dist", "assets", "margin.js")), "the background notes script should be copied");
  assert(styles.includes(".margin-note"), "the background notes should be styled");
  assert(day1.includes("data-margin-notes"), "a lesson should include the background notes");
  assert(index.includes("assets/favicon.png"), "the site should use the pixel favicon");
  assert(index.includes("practice.html"), "the index should link to practice");
  assert(index.includes("notes.html"), "the index should link to notes");
  assert(index.includes("data-lesson-search"), "the index should include lesson search");
  assert(index.includes("data-export"), "the index should include progress export");
  assert(index.includes("data-week-map"), "the index should include the week map");
  assert((index.match(/data-week="/g) || []).length === 13, "the week map should list 13 weeks");
  assert(index.includes("data-badges"), "the index should include study badges");
  assert(index.includes("data-badge=\"streak-3\""), "the index should include the streak badges");
  assert(index.includes("data-badge=\"practice-all\""), "the index should include the practice badges");
  assert(day1.includes("data-copy"), "open lessons should include a copy button");
  assert(day1.includes("data-lesson-note"), "open lessons should include a notes box");
  assert(day1.includes("data-lesson-check"), "open lessons should include a concept check");
  assert(!locked.includes("data-lesson-check"), "a locked lesson should not publish its concept check");
  assert(index.includes("errors.html"), "the index should link to the error drill");
  assert(index.includes("playground.html"), "the index should link to the playground");
  const errorsPage = fs.readFileSync(path.join(root, "dist", "errors.html"), "utf8");
  const playground = fs.readFileSync(path.join(root, "dist", "playground.html"), "utf8");
  assert(errorsPage.includes("Read the diagnostic"), "errors page should render");
  assert(playground.includes("Check one file"), "playground page should render");
  assert(fs.existsSync(path.join(root, "dist", "assets", "ts", "typescript.js")), "the playground compiler should be copied");
  assert(practice.includes("Multiple choice"), "practice page should render");
  assert(practice.includes("Review misses"), "practice page should include a review list");
  assert(practice.includes("any and unknown"), "practice page should include an interview question");
  assert(practice.includes("mcq-guard"), "practice page should include the added questions");
  const notes = fs.readFileSync(path.join(root, "dist", "notes.html"), "utf8");
  assert(notes.includes("Private notes"), "notes page should render");
  assert(notes.includes("Other people cannot see them"), "notes page should say notes stay in the browser");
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
