import fs from "node:fs";
import path from "node:path";
import { renderMarkdown, escapeHtml } from "./markdown.mjs";
import { assertCurriculum, loadLessons } from "./lessons.mjs";
import { weekForDay, weeks } from "./weeks.mjs";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const site = path.join(root, "site");

function mascotFace() {
  return `<svg class="coach-face" viewBox="0 0 120 128" width="92" height="98" aria-hidden="true" focusable="false">
        <path class="face-antenna face-antenna-line" d="M38 42 C32 30, 26 22, 32 12 C36 6, 44 10, 40 16 C36 22, 44 26, 40 36"/>
        <path class="face-antenna face-antenna-line" d="M82 42 C88 30, 94 22, 88 12 C84 6, 76 10, 80 16 C84 22, 76 26, 80 36"/>
        <path class="face-antenna" d="M38 42 C32 30, 26 22, 32 12 C36 6, 44 10, 40 16 C36 22, 44 26, 40 36"/>
        <path class="face-antenna" d="M82 42 C88 30, 94 22, 88 12 C84 6, 76 10, 80 16 C84 22, 76 26, 80 36"/>
        <path class="face-shell" d="M18 52 C18 28, 36 16, 60 16 C84 16, 102 28, 102 52 L102 96 C102 114, 84 124, 60 124 C36 124, 18 114, 18 96 Z"/>
        <path class="face-shade" d="M84 24 C98 34, 102 48, 102 62 L102 96 C102 112, 88 122, 72 124 C88 116, 94 102, 94 88 L94 58 C94 44, 90 32, 84 24 Z"/>
        <rect class="face-visor" x="30" y="46" width="60" height="42" rx="16"/>
        <ellipse class="face-cheek" cx="42" cy="76" rx="5.2" ry="3.1"/>
        <ellipse class="face-cheek" cx="78" cy="76" rx="5.2" ry="3.1"/>
        <g class="eyes eyes-happy">
          <path d="M38 64 Q46 54 54 64"/>
          <path d="M66 64 Q74 54 82 64"/>
        </g>
        <g class="eyes eyes-open">
          <circle cx="46" cy="62" r="4.6"/>
          <circle cx="74" cy="62" r="4.6"/>
          <circle class="face-glint" cx="47.6" cy="60.4" r="1.5"/>
          <circle class="face-glint" cx="75.6" cy="60.4" r="1.5"/>
        </g>
        <g class="eyes eyes-soft">
          <path d="M38 63 Q46 58 54 63"/>
          <path d="M66 63 Q74 58 82 63"/>
        </g>
        <g class="eyes eyes-wink">
          <path d="M38 64 Q46 54 54 64"/>
          <path d="M66 63 H82"/>
        </g>
        <g class="eyes eyes-think">
          <circle cx="48" cy="59" r="4.2"/>
          <circle cx="76" cy="59" r="4.2"/>
          <circle class="face-glint" cx="49.4" cy="57.6" r="1.3"/>
          <circle class="face-glint" cx="77.4" cy="57.6" r="1.3"/>
        </g>
        <g class="eyes eyes-wow">
          <circle cx="46" cy="62" r="5.6"/>
          <circle cx="74" cy="62" r="5.6"/>
          <circle class="face-glint" cx="48" cy="60" r="1.7"/>
          <circle class="face-glint" cx="76" cy="60" r="1.7"/>
        </g>
        <g class="eyes eyes-blink">
          <path d="M38 63 H54"/>
          <path d="M66 63 H82"/>
        </g>
        <g class="mouth mouth-happy"><path d="M52 74 Q60 81 68 74"/></g>
        <g class="mouth mouth-soft"><path d="M53 75 Q60 79 67 75"/></g>
        <g class="mouth mouth-think"><path d="M54 76 H66"/></g>
        <g class="mouth mouth-wow"><circle cx="60" cy="76" r="3.4"/></g>
        <g class="mouth mouth-cheer"><path d="M47 72 Q60 88 73 72"/></g>
      </svg>`;
}

function pageShell({ title, description, depth, bodyAttrs, main, extraScripts = "" }) {
  const prefix = depth === 0 ? "" : "../";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" href="${prefix}assets/favicon.png" type="image/png">
  <link rel="stylesheet" href="${prefix}assets/styles.css?v=18">
  <script>
    try {
      if (localStorage.getItem("typescript-slowly-theme") === "night") {
        document.documentElement.dataset.theme = "night";
      }
    } catch (error) {}
  </script>
</head>
<body ${bodyAttrs}>
  <a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <div class="top-inner">
      <a class="brand" href="${prefix}index.html">
        <img class="brand-logo" src="${prefix}assets/logo.png" width="48" height="48" alt="">
        <span class="brand-text"><span class="brand-name">TypeScript</span> <span class="brand-slowly">slowly</span></span>
      </a>
      <nav class="top-nav" aria-label="Site">
        <a href="${prefix}index.html">Lessons</a>
        <a href="${prefix}practice.html">Practice</a>
        <a href="${prefix}errors.html">Errors</a>
        <a href="${prefix}playground.html">Playground</a>
        <a href="${prefix}notes.html">Notes</a>
      </nav>
      <div class="top-tools">
        <p class="top-progress" data-progress-label>Progress is saved in this browser.</p>
        <button type="button" class="theme-toggle" data-theme-toggle aria-pressed="false">Night mode</button>
      </div>
    </div>
  </header>
  <main id="main">
${main}
  </main>
  <footer class="foot">
    <p>Ninety short lessons. The wording is original. Each day cites the handbook, the Deep Dive, or the books it is paced after.</p>
  </footer>
  <aside class="coach" data-coach data-mood="happy">
    <div class="coach-bubble" role="status" aria-live="polite">
      <p class="coach-name">Bit</p>
      <p data-coach-line>Hi, I am Bit. One small lesson today is enough.</p>
      <button type="button" class="text-button" data-coach-next>Another tip</button>
    </div>
    <button type="button" class="coach-mascot" data-coach-toggle aria-expanded="true" aria-label="Bit, the course mascot">
      ${mascotFace()}
    </button>
  </aside>
  <script src="${prefix}assets/app.js?v=18"></script>
  <script src="${prefix}assets/mascot.js?v=18"></script>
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
  const weekMap = weeks
    .map((week) => {
      const days = week.end - week.start + 1;
      const open = week.start <= unlockedThrough;
      return `<li>
  <a class="week-card${open ? "" : " is-locked"}" href="#week-${week.week}" data-week="${week.week}" data-start="${week.start}" data-end="${week.end}">
    <span class="week-card-kicker">Week ${week.week}</span>
    <span class="week-card-title">${escapeHtml(week.title)}</span>
    <span class="week-card-count" data-week-count>0 of ${days} marked done</span>
    <span class="week-card-bar" aria-hidden="true"><span data-week-fill></span></span>
    <span class="week-card-state" data-week-state>${open ? "Open" : "Locked"}</span>
  </a>
</li>`;
    })
    .join("\n");
  const sections = weeks
    .map((week) => {
      const items = lessons
        .filter((lesson) => lesson.week === week.week)
        .map((lesson) => {
          const open = lesson.day <= unlockedThrough;
          const href = `day/${String(lesson.day).padStart(2, "0")}.html`;
          const search = `${lesson.title} ${lesson.summary}`.toLowerCase();
          return `<li class="day${open ? "" : " is-locked"}" data-day="${lesson.day}" data-open="${open ? "true" : "false"}" data-search="${escapeHtml(search)}">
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
      <h1><span class="title-main">TypeScript</span> <span class="title-slowly">slowly</span></h1>
      <p class="lede">One small idea a day for a programmer who already knows Java and Python, and is meeting JavaScript's type system for the first time.</p>
      <div class="hero-actions">
        <a class="button" data-continue href="day/01.html">Start with day 1</a>
        <a class="button button-quiet" href="practice.html">Test yourself</a>
        <p class="quiet">${unlockedThrough} of 90 lessons open on this site.</p>
      </div>
      <div class="bar" data-progress role="progressbar" aria-valuemin="0" aria-valuemax="90" aria-valuenow="0">
        <span data-progress-fill></span>
      </div>
      <p class="quiet" data-streak>Streak: 0 days</p>
      <section class="badges" data-badges>
        <h2>Badges</h2>
        <ul class="badge-list">
          <li class="badge" data-badge="streak-3">
            <span class="badge-name">3-day streak</span>
            <span class="badge-need">Study on 3 days in a row</span>
          </li>
          <li class="badge" data-badge="streak-7">
            <span class="badge-name">7-day streak</span>
            <span class="badge-need">Study on 7 days in a row</span>
          </li>
          <li class="badge" data-badge="streak-14">
            <span class="badge-name">14-day streak</span>
            <span class="badge-need">Study on 14 days in a row</span>
          </li>
          <li class="badge" data-badge="weeks">
            <span class="badge-name" data-weeks-badge>Weeks finished</span>
            <span class="badge-need" data-weeks-need>Mark every day of a week done</span>
          </li>
          <li class="badge" data-badge="practice-1">
            <span class="badge-name">First practice check</span>
            <span class="badge-need">Pass 1 practice check</span>
          </li>
          <li class="badge" data-badge="practice-10">
            <span class="badge-name">10 practice checks</span>
            <span class="badge-need">Pass 10 practice checks</span>
          </li>
          <li class="badge" data-badge="practice-all">
            <span class="badge-name">All practice checks</span>
            <span class="badge-need">Pass all 36 practice checks</span>
          </li>
        </ul>
      </section>
      <div class="backup-row">
        <button type="button" class="button button-quiet" data-export>Export progress</button>
        <label class="button button-quiet import-label">Import progress<input type="file" accept="application/json,.json" data-import></label>
        <p class="quiet" data-backup-status></p>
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
    <div class="search-row">
      <label class="answer-label" for="lesson-search">Search lessons</label>
      <input id="lesson-search" data-lesson-search type="search" placeholder="Title or summary" autocomplete="off">
      <p class="quiet" data-search-empty hidden>No lessons match that search.</p>
    </div>
    <section class="week-map" data-week-map>
      <h2>Week map</h2>
      <ol class="week-cards">${weekMap}</ol>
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

function lessonCheckHtml(day) {
  const checks = JSON.parse(fs.readFileSync(path.join(root, "practice", "lesson-checks.json"), "utf8"));
  const check = checks.find((item) => item.day === day);
  if (!check) throw new Error(`missing lesson check for day ${day}`);
  const json = JSON.stringify(check).replaceAll("<", "\\u003c");
  return `      <section class="lesson-check" data-lesson-check>
        <h2>Check the idea</h2>
        <p class="quiet">One question about this lesson. The result stays in this browser.</p>
        <div data-check-root></div>
        <script type="application/json" id="lesson-check">${json}</script>
      </section>`;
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
      <section class="lesson-notes">
        <label class="answer-label" for="lesson-note">Notes for this day</label>
        <textarea id="lesson-note" data-lesson-note rows="4" maxlength="4000" placeholder="Saved in this browser."></textarea>
        <p class="quiet" data-note-status></p>
      </section>
${lessonCheckHtml(lesson.day)}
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
    extraScripts: open ? `  <script src="../assets/lesson-check.js?v=18"></script>` : "",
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
    <section class="practice-block" id="review">
      <h2>Review misses</h2>
      <p class="quiet" data-review-empty>No misses in this browser.</p>
      <ul class="review-list" data-review-list></ul>
    </section>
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
    extraScripts: `  <script src="assets/practice.js?v=18"></script>`,
  });
}

function renderNotes(unlockedThrough) {
  const main = `    <header class="hero">
      <p class="kicker">Notes</p>
      <h1>Private notes</h1>
      <p class="lede">Write a short note with no name. Use it for what confused you, or what finally clicked.</p>
      <p class="notes-banner">These notes stay in this browser. Other people cannot see them.</p>
    </header>
    <div class="notes-list" data-notes-list aria-live="polite"></div>
    <form class="notes-form" data-notes-form>
      <label class="answer-label" for="notes-input">Your note</label>
      <textarea id="notes-input" data-notes-input rows="4" maxlength="500" placeholder="Up to 500 characters."></textarea>
      <div class="q-actions">
        <button type="submit" class="button">Save note</button>
        <button type="button" class="text-button" data-notes-clear>Clear notes in this browser</button>
      </div>
      <p class="q-result" data-notes-status></p>
    </form>`;
  return pageShell({
    title: "Private notes",
    description: "Private notes about the TypeScript course, saved in this browser.",
    depth: 0,
    bodyAttrs: `data-page="notes" data-total="90" data-unlocked="${unlockedThrough}"`,
    main,
    extraScripts: `  <script src="assets/notes.js?v=18"></script>`,
  });
}

function renderErrors(unlockedThrough) {
  const bank = JSON.parse(fs.readFileSync(path.join(root, "practice", "errors.json"), "utf8"));
  const json = JSON.stringify(bank).replaceAll("<", "\\u003c");
  const main = `    <header class="hero">
      <p class="kicker">Errors</p>
      <h1>Read the diagnostic</h1>
      <p class="lede">Each item is a location, a code, and a sentence. Say what the checker is objecting to. These are original examples in the shape of a real diagnostic.</p>
      <p class="quiet" data-error-summary>Checking this browser…</p>
    </header>
    <section class="practice-block" id="review">
      <h2>Review misses</h2>
      <p class="quiet" data-error-review-empty>No misses in this browser.</p>
      <ul class="review-list" data-error-review></ul>
    </section>
    <section class="practice-block">
      <h2>Diagnostics</h2>
      <div data-error-list></div>
    </section>
    <script type="application/json" id="error-bank">${json}</script>`;
  return pageShell({
    title: "Read the diagnostic",
    description: "Practice reading TypeScript error messages.",
    depth: 0,
    bodyAttrs: `data-page="errors" data-total="90" data-unlocked="${unlockedThrough}"`,
    main,
    extraScripts: `  <script src="assets/errors.js?v=18"></script>`,
  });
}

function renderPlayground(unlockedThrough) {
  const main = `    <header class="hero">
      <p class="kicker">Playground</p>
      <h1>Check one file</h1>
      <p class="lede">Write TypeScript and ask the checker. This page checks one file with strict on and target es2025. It does not run a whole project.</p>
      <p class="quiet">The course lessons use TypeScript 7. That compiler is a native program, so this page uses the last JavaScript build of the checker, TypeScript 6.0.3, with the same strict settings.</p>
    </header>
    <label class="answer-label" for="playground-code">TypeScript</label>
    <textarea id="playground-code" data-playground-code rows="14" spellcheck="false">const greeting: string = "hello";
console.log(greeting);</textarea>
    <div class="q-actions">
      <button type="button" class="button" data-playground-check>Check</button>
    </div>
    <p class="q-result" data-playground-status>The checker loads when you press Check.</p>
    <pre class="q-solution" data-playground-output hidden><code></code></pre>`;
  return pageShell({
    title: "Playground",
    description: "Typecheck one TypeScript file in the browser.",
    depth: 0,
    bodyAttrs: `data-page="playground" data-total="90" data-unlocked="${unlockedThrough}"`,
    main,
    extraScripts: `  <script src="assets/ts/typescript.js?v=18"></script>
  <script src="assets/playground.js?v=18"></script>`,
  });
}

function copyCompiler(dest) {
  const lib = path.join(root, "node_modules", "typescript-js", "lib");
  if (!fs.existsSync(path.join(lib, "typescript.js"))) {
    throw new Error("typescript-js is not installed. Run npm ci before building the playground.");
  }
  fs.mkdirSync(dest, { recursive: true });
  fs.copyFileSync(path.join(lib, "typescript.js"), path.join(dest, "typescript.js"));
  fs.mkdirSync(path.join(dest, "lib"), { recursive: true });
  const libs = fs.readdirSync(lib).filter((name) => name.startsWith("lib.") && name.endsWith(".d.ts"));
  for (const name of libs) {
    fs.copyFileSync(path.join(lib, name), path.join(dest, "lib", name));
  }
  fs.writeFileSync(path.join(dest, "lib", "index.json"), JSON.stringify(libs));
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
  fs.mkdirSync(path.join(dist, "assets", "fonts"), { recursive: true });
  fs.mkdirSync(path.join(dist, "day"), { recursive: true });
  for (const asset of ["styles.css", "app.js", "mascot.js", "practice.js", "notes.js", "lesson-check.js", "errors.js", "playground.js", "logo.png", "favicon.png"]) {
    fs.copyFileSync(path.join(site, asset), path.join(dist, "assets", asset));
  }
  copyCompiler(path.join(dist, "assets", "ts"));
  for (const font of ["Silkscreen-Regular.ttf", "Silkscreen-Bold.ttf"]) {
    fs.copyFileSync(path.join(site, "fonts", font), path.join(dist, "assets", "fonts", font));
  }
  fs.writeFileSync(path.join(dist, "index.html"), renderIndex(lessons, unlockedThrough));
  fs.writeFileSync(path.join(dist, "practice.html"), renderPractice(unlockedThrough));
  fs.writeFileSync(path.join(dist, "notes.html"), renderNotes(unlockedThrough));
  fs.writeFileSync(path.join(dist, "errors.html"), renderErrors(unlockedThrough));
  fs.writeFileSync(path.join(dist, "playground.html"), renderPlayground(unlockedThrough));
  for (const lesson of lessons) {
    const file = path.join(dist, "day", `${String(lesson.day).padStart(2, "0")}.html`);
    fs.writeFileSync(file, renderLesson(lesson, lessons, unlockedThrough));
  }
  console.log(`Built ${lessons.length} lessons. Days 1–${unlockedThrough} are open.`);
}

main();
