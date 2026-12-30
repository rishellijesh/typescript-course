(() => {
const DONE_KEY = "typescript-slowly-done";
const DATES_KEY = "typescript-slowly-dates";
const PRACTICE_KEY = "typescript-slowly-practice";
const COACH_KEY = "typescript-slowly-coach";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readDone() {
  const data = readJson(DONE_KEY, []);
  if (!Array.isArray(data)) return new Set();
  return new Set(data.filter((n) => Number.isInteger(n) && n >= 1 && n <= 90));
}

function readDates() {
  const data = readJson(DATES_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.filter((value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function streakLength() {
  const set = new Set(readDates());
  const cursor = new Date();
  if (!set.has(localDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(localDate(cursor))) return 0;
  }
  let count = 0;
  while (set.has(localDate(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function practicePassed() {
  const score = readJson(PRACTICE_KEY, {});
  if (!score || typeof score !== "object" || Array.isArray(score)) return 0;
  return Object.values(score).filter((item) => item && item.ok).length;
}

function pageText(selector) {
  const node = document.querySelector(selector);
  return node ? node.textContent.trim() : "";
}

function coachLines() {
  const page = document.body.dataset.page || "";
  const streak = streakLength();
  const done = readDone();
  const unlocked = Number(document.body.dataset.unlocked || "0");

  if (page === "lesson") {
    if (document.querySelector(".is-locked-page")) {
      return [
        "This day is not open yet. Read the open lessons first. The next one arrives on its own day.",
        "Waiting is part of the pace. One idea a day sticks better than ten in a rush.",
      ];
    }
    const day = Number(document.body.dataset.day || "0");
    const title = pageText("h1") || "this lesson";
    const summary = pageText(".lede");
    const lines = [
      `Today is ${title}. ${summary}`.trim(),
      "Read it once, slowly. Then type the examples yourself. Pasting teaches your clipboard, not your hands.",
      "Try the exercise before you open the answer. A wrong try is still a useful try.",
      "If a line confuses you, write it in the notes box. Future you will want that sentence.",
    ];
    if (done.has(day)) {
      lines.unshift("This day is marked done. You can still reread it. The checkmark stays in this browser.");
    } else {
      lines.push("When the idea feels clear, mark the day done. That is the whole finish line.");
    }
    return lines;
  }

  if (page === "practice") {
    const passed = practicePassed();
    return [
      passed
        ? `${passed} practice checks are passed in this browser. A miss stays on the review list until you get it right.`
        : "Start with one question. A miss is useful. It stays on the review list until you get it right.",
      "For an interview question, say the answer in your own words before you open the notes.",
      "You already know Java and Python. Use that. Ask what TypeScript is doing differently.",
    ];
  }

  if (page === "errors") {
    return [
      "Read a diagnostic in three steps: the location, the code, then the sentence.",
      "The checker is picky on purpose. The message is the lesson.",
      "If you miss one, it stays on the review list. Come back and read it again.",
    ];
  }

  if (page === "playground") {
    return [
      "Change one line, then press Check. See which sentence the checker writes.",
      "This page checks one file. It does not run a whole project.",
      "A type error is not a crash. It is the checker asking you to look again.",
    ];
  }

  if (page === "notes") {
    return [
      "Write what confused you, or what finally clicked. No name needed.",
      "These notes stay in this browser. Other people cannot see them.",
    ];
  }

  const openDone = [...done].filter((day) => day <= unlocked).length;
  const lines = [];
  if (streak >= 7) lines.push(`You are on a ${streak}-day streak. Slow and steady is the whole method.`);
  else if (streak >= 3) lines.push(`You are on a ${streak}-day streak. Keep the pace. One lesson is enough.`);
  else if (streak === 1) lines.push("You studied today. Come back tomorrow and the streak keeps going.");
  else lines.push("Hi, I am Bit. One small lesson today is enough. I will keep you company.");

  if (unlocked > 0 && openDone >= unlocked) {
    lines.push("Every open lesson is marked done. The next day opens later. Rest is allowed.");
  } else if (unlocked > 0) {
    lines.push(`${openDone} of ${unlocked} open lessons are marked done. Open the next one and type the examples.`);
  }

  lines.push("TypeScript is JavaScript plus a checker. The types help you before the program runs.");
  lines.push("You already know how to program. This course is about the type system, one day at a time.");
  return lines;
}

function coachOpen() {
  try {
    const saved = localStorage.getItem(COACH_KEY);
    if (saved === "closed") return false;
    if (saved === "open") return true;
  } catch {
    // Fall through to the screen-size default.
  }
  return window.matchMedia("(min-width: 641px)").matches;
}

function setCoachOpen(open) {
  try {
    localStorage.setItem(COACH_KEY, open ? "open" : "closed");
  } catch {
    // The bubble can still open and close for this visit.
  }
}

let lineIndex = 0;
let cheer = "";
let cheering = false;

const FACE_MOODS = ["wink", "think", "wow", "soft", "cheer"];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let moodIndex = 0;
let emoteTimer = 0;

function faceFile(night, mood) {
  const base = night ? "mascot-night" : "mascot";
  return mood === "happy" ? `${base}.png` : `${base}-${mood}.png`;
}

function showFace(mood) {
  const day = document.querySelector("[data-mascot-day]");
  const night = document.querySelector("[data-mascot-night]");
  if (day) day.src = day.src.replace(/mascot(?:-[a-z]+)?\.png(?:\?.*)?$/, faceFile(false, mood));
  if (night) night.src = night.src.replace(/mascot-night(?:-[a-z]+)?\.png(?:\?.*)?$/, faceFile(true, mood));
}

function setMood(mood) {
  const root = document.querySelector("[data-coach]");
  if (!root) return;
  root.dataset.mood = mood;
  if (!root.classList.contains("is-blink")) showFace(mood);
}

function restFace() {
  if (cheering) setMood("cheer");
  else setMood("happy");
}

function emoteOnce(mood) {
  if (reduceMotion.matches || cheering) return;
  window.clearTimeout(emoteTimer);
  setMood(mood);
  emoteTimer = window.setTimeout(restFace, 1400);
}

function nextEmote() {
  const mood = FACE_MOODS[moodIndex % FACE_MOODS.length];
  moodIndex += 1;
  emoteOnce(mood);
}

function blinkOnce() {
  const root = document.querySelector("[data-coach]");
  if (!root || reduceMotion.matches) return;
  root.classList.add("is-blink");
  showFace("blink");
  window.setTimeout(() => {
    root.classList.remove("is-blink");
    showFace(root.dataset.mood || "happy");
  }, 160);
}

function startFace() {
  setMood("happy");
  if (reduceMotion.matches) return;
  const loopBlink = () => {
    window.setTimeout(() => {
      blinkOnce();
      loopBlink();
    }, 2800 + Math.floor(Math.random() * 1600));
  };
  const loopEmote = () => {
    window.setTimeout(() => {
      if (!cheering) nextEmote();
      loopEmote();
    }, 6400);
  };
  loopBlink();
  loopEmote();
}

function renderCoach() {
  const root = document.querySelector("[data-coach]");
  if (!root) return;
  const lines = coachLines();
  if (lineIndex >= lines.length) lineIndex = 0;
  const line = root.querySelector("[data-coach-line]");
  if (line) line.textContent = cheer || lines[lineIndex] || "";
  const open = coachOpen();
  root.classList.toggle("is-closed", !open);
  root.classList.toggle("is-cheer", cheering);
  if (cheering) setMood("cheer");
  else if (root.dataset.mood === "cheer") setMood("happy");
  const toggle = root.querySelector("[data-coach-toggle]");
  if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
}

document.addEventListener("click", (event) => {
  const toggle = event.target.closest("[data-coach-toggle]");
  if (toggle) {
    setCoachOpen(!coachOpen());
    renderCoach();
    return;
  }

  const next = event.target.closest("[data-coach-next]");
  if (next) {
    cheer = "";
    cheering = false;
    lineIndex += 1;
    nextEmote();
    renderCoach();
    return;
  }

  const mark = event.target.closest("[data-mark-done]");
  if (mark) {
    const day = Number(document.body.dataset.day || "0");
    window.setTimeout(() => {
      const marked = readDone().has(day);
      cheering = marked;
      cheer = marked
        ? "Day marked. Nice work. Stop here if you want. Tomorrow can be the next idea."
        : "Checkmark cleared. You can mark the day again when you are ready.";
      setCoachOpen(true);
      renderCoach();
      if (!marked) emoteOnce("soft");
    }, 0);
  }
});

renderCoach();
startFace();
})();
