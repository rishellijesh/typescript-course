import fs from "node:fs";
import path from "node:path";
import { renderMarkdown, escapeHtml } from "./markdown.mjs";
import { assertCurriculum, loadLessons } from "./lessons.mjs";
import { weekForDay, weeks } from "./weeks.mjs";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const site = path.join(root, "site");

function pageShell({ title, description, depth, bodyAttrs, main, extraScripts = "" }) {
  const prefix = depth === 0 ? "" : "../";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}assets/styles.css?v=4">
</head>
<body ${bodyAttrs}>
  <a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <div class="top-inner">
      <a class="brand" href="${prefix}index.html">TypeScript, slowly</a>
      <nav class="top-nav" aria-label="Site">
        <a href="${prefix}index.html">Lessons</a>
        <a href="${prefix}practice.html">Practice</a>
      </nav>
      <p class="top-progress" data-progress-label>Progress is saved in this browser.</p>
    </div>
  </header>
  <main id="main">
${main}
  </main>
  <footer class="foot">
    <p>Ninety short lessons. The wording is original. Each day cites the handbook, the Deep Dive, or the books it is paced after.</p>
  </footer>
  <script src="${prefix}assets/app.js?v=4"></script>
${extraScripts}
</body>
</html>
`;
}

function renderIndex(lessons, unlockedThrough) {
  const weekNav = weeks
    .map(
      (week) =>
        `<a href="#week-${week.week}">Week ${week.week}</a>`,
    )
    .join("");
  const sections = weeks
    .map((week) => {
      const items = lessons
        .filter((lesson) => lesson.week === week.week)
        .map((lesson) => {
          const open = lesson.day <= unlockedThrough;
          const href = `day/${String(lesson.day).padStart(2, "0")}.html`;
          return `<li class="day${open ? "" : " is-locked"}" data-day="${lesson.day}" data-open="${open ? "true" : "false"}">
  <a href="${href}">
    <span class="num">${String(lesson.day).padStart(2, "0")}</span>
    <span class="day-copy">
      <span class="day-title">${escapeHtml(lesson.title)}</span>
      <span class="day-summary">${escapeHtml(lesson.summary)}</span>
    </span>
    <span class="state">${open ? "Open" : "Locked"}<span class="tick"> · Done</span></span>
  </a>
</li>`;
        })
        .join("\n");
      return `<section class="week" id="week-${week.week}">
  <header class="week-head">
    <p class="kicker">Week ${week.week} · days ${week.start}–${week.end}</p>
    <h2>${escapeHtml(week.title)}</h2>
    <p>${escapeHtml(week.blurb)}</p>
  </header>
  <ol class="days">
${items}
  </ol>
</section>`;
    })
    .join("\n");

  const main = `    <header class="hero">
      <p class="kicker">A ninety-day course</p>
      <h1>TypeScript, slowly</h1>
      <p class="lede">One small idea a day for a programmer who already knows Java and Python, and is meeting JavaScript's type system for the first time.</p>
      <div class="hero-actions">
        <a class="button" data-continue href="day/01.html">Start with day 1</a>
        <a class="button button-quiet" href="practice.html">Test yourself</a>
        <p class="quiet">${unlockedThrough} of 90 lessons open on this site.</p>
      </div>
      <div class="bar" data-progress role="progressbar" aria-valuemin="0" aria-valuemax="90" aria-valuenow="0">
        <span data-progress-fill></span>
      </div>
    </header>
    <section class="how">
      <h2>How a day works</h2>
      <ol>
        <li>Read the lesson once, slowly. The comparisons to Java and Python are there because those are the languages you already think in.</li>
        <li>Type the examples yourself. Pasting teaches your clipboard, not your hands.</li>
        <li>Do the exercise before you open the answer. Then mark the day done. The checkmark stays in this browser.</li>
      </ol>
      <p>A new lesson is published once a day. Later lessons are listed here so you can see the road, and their full text stays off the site until they open. The source files are in the repository if you deliberately want to read ahead.</p>
    </section>
    <nav class="week-nav" aria-label="Weeks">${weekNav}</nav>
${sections}
    <p class="reset-row"><button type="button" class="text-button" data-reset-progress>Clear checkmarks in this browser</button></p>`;

  return pageShell({
    title: "TypeScript, slowly",
    description:
      "Ninety short daily lessons in TypeScript for a programmer who knows Java and Python.",
    depth: 0,
    bodyAttrs: `data-page="index" data-total="90" data-unlocked="${unlockedThrough}"`,
    main,
  });
}

function renderLesson(lesson, lessons, unlockedThrough) {
  const open = lesson.day <= unlockedThrough;
  const week = weekForDay(lesson.day);
  const previous = lessons.find((item) => item.day === lesson.day - 1);
  const next = lessons.find((item) => item.day === lesson.day + 1);
  const pager = [previous, next]
    .map((item, index) => {
      if (!item) return `<span></span>`;
      const href = `${String(item.day).padStart(2, "0")}.html`;
      const label = index === 0 ? "Previous" : "Next";
      const state = item.day <= unlockedThrough ? "" : " (locked)";
      return `<a class="pager-link" href="${href}"><span>${label}</span> ${escapeHtml(item.title)}${state}</a>`;
    })
    .join("\n      ");

  let body;
  if (open) {
    body = `    <article class="lesson">
      <p class="kicker">Day ${lesson.day} of 90 · Week ${week.week} · ${escapeHtml(week.title)} · about ${lesson.minutes} minutes</p>
      <h1>${escapeHtml(lesson.title)}</h1>
      <p class="lede">${escapeHtml(lesson.summary)}</p>
      <div class="content">
${renderMarkdown(lesson.body)}
      </div>
      <div class="done-row">
        <button type="button" class="button" data-mark-done>Mark this day done</button>
      </div>
      <nav class="pager" aria-label="Nearby lessons">
      ${pager}
      </nav>
    </article>`;
  } else {
    body = `    <article class="lesson is-locked-page">
      <p class="kicker">Day ${lesson.day} of 90 · Week ${week.week} · ${escapeHtml(week.title)}</p>
      <h1>${escapeHtml(lesson.title)}</h1>
      <p class="lede">${escapeHtml(lesson.summary)}</p>
      <div class="locked-note">
        <p>This lesson is written, and it is not on the site yet. One lesson is published each day. Read the open days first. The full text will be here when day ${lesson.day} unlocks.</p>
        <p><a href="../index.html">Back to the course index</a></p>
      </div>
      <nav class="pager" aria-label="Nearby lessons">
      ${pager}
      </nav>
    </article>`;
  }

  return pageShell({
    title: `Day ${lesson.day}: ${lesson.title}`,
    description: lesson.summary,
    depth: 1,
    bodyAttrs: `data-page="lesson" data-day="${lesson.day}" data-total="90" data-unlocked="${unlockedThrough}"`,
    main: body,
  });
}

function renderPractice(unlockedThrough) {
  const bank = JSON.parse(fs.readFileSync(path.join(root, "practice", "bank.json"), "utf8"));
  const json = JSON.stringify(bank).replaceAll("<", "\\u003c");
  const main = `    <header class="hero">
      <p class="kicker">Practice</p>
      <h1>Test yourself</h1>
      <p class="lede">Multiple choice, short coding answers, and the questions interviewers actually ask. These are original prompts in the words of this course. Your score stays in this browser.</p>
      <p class="quiet" data-practice-summary>Checking this browser…</p>
    </header>
    <section class="practice-block" id="mcq">
      <h2>Multiple choice</h2>
      <div data-mcq></div>
    </section>
    <section class="practice-block" id="code">
      <h2>Coding</h2>
      <p>Type the answer. The checker ignores spaces and comments. It is a text match against a known solution, not the TypeScript compiler.</p>
      <div data-code></div>
    </section>
    <section class="practice-block" id="interview">
      <h2>Interview</h2>
      <p>Answer out loud or in the box. Then open the notes and see whether you mentioned what an interviewer is listening for.</p>
      <div data-interview></div>
    </section>
    <script type="application/json" id="practice-bank">${json}</script>`;
  return pageShell({
    title: "Test yourself",
    description: "Multiple choice, coding checks, and TypeScript interview questions.",
    depth: 0,
    bodyAttrs: `data-page="practice" data-total="90" data-unlocked="${unlockedThrough}"`,
    main,
    extraScripts: `  <script src="assets/practice.js?v=4"></script>`,
  });
}

function resetDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function main() {
  const course = JSON.parse(fs.readFileSync(path.join(root, "course.json"), "utf8"));
  const unlockedThrough = Number(course.unlockedThrough);
  const lessons = loadLessons();
  assertCurriculum(lessons);
  if (!Number.isInteger(unlockedThrough) || unlockedThrough < 1 || unlockedThrough > 90) {
    throw new Error("course.json unlockedThrough must be from 1 to 90");
  }

  resetDir(dist);
  fs.mkdirSync(path.join(dist, "assets"), { recursive: true });
  fs.mkdirSync(path.join(dist, "day"), { recursive: true });
  for (const asset of ["styles.css", "app.js", "practice.js", "favicon.svg"]) {
    fs.copyFileSync(path.join(site, asset), path.join(dist, "assets", asset));
  }
  fs.writeFileSync(path.join(dist, "index.html"), renderIndex(lessons, unlockedThrough));
  fs.writeFileSync(path.join(dist, "practice.html"), renderPractice(unlockedThrough));
  for (const lesson of lessons) {
    const file = path.join(dist, "day", `${String(lesson.day).padStart(2, "0")}.html`);
    fs.writeFileSync(file, renderLesson(lesson, lessons, unlockedThrough));
  }
  console.log(`Built ${lessons.length} lessons. Days 1–${unlockedThrough} are open.`);
}

main();
