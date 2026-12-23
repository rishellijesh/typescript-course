const DONE_KEY = "typescript-slowly-done";
const NOTES_KEY = "typescript-slowly-notes";
const DATES_KEY = "typescript-slowly-dates";
const PRACTICE_KEY = "typescript-slowly-practice";
const JOURNAL_KEY = "typescript-slowly-journal";
const THEME_KEY = "typescript-slowly-theme";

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

function writeDone(done) {
  localStorage.setItem(DONE_KEY, JSON.stringify([...done].sort((a, b) => a - b)));
}

function readNotes() {
  const data = readJson(NOTES_KEY, {});
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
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

function recordStudyDay() {
  const dates = new Set(readDates());
  dates.add(localDate());
  localStorage.setItem(DATES_KEY, JSON.stringify([...dates].sort()));
}

function streakLength(dates) {
  const set = new Set(dates);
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

function dayHref(day) {
  return `day/${String(day).padStart(2, "0")}.html`;
}

function refresh() {
  const done = readDone();
  const total = Number(document.body.dataset.total || "90");
  const unlocked = Number(document.body.dataset.unlocked || "0");

  document.querySelectorAll("[data-day]").forEach((el) => {
    const day = Number(el.dataset.day);
    el.classList.toggle("is-done", done.has(day));
  });

  const label = document.querySelector("[data-progress-label]");
  if (label) {
    const markedOpen = [...document.querySelectorAll("[data-open='true']")].filter((el) =>
      done.has(Number(el.dataset.day)),
    ).length;
    const openCount = document.querySelectorAll("[data-open='true']").length;
    if (document.body.dataset.page === "index" && openCount > 0) {
      label.textContent = `${markedOpen} of ${openCount} open lessons marked done`;
    } else {
      label.textContent = `${done.size} marked done · ${unlocked} of ${total} open`;
    }
  }

  const bar = document.querySelector("[data-progress]");
  const fill = document.querySelector("[data-progress-fill]");
  if (bar && fill) {
    const pct = total === 0 ? 0 : (done.size / total) * 100;
    fill.style.width = `${pct}%`;
    bar.setAttribute("aria-valuenow", String(done.size));
    bar.setAttribute("aria-valuemax", String(total));
    bar.setAttribute(
      "aria-valuetext",
      `${done.size} of ${total} lessons marked done. ${unlocked} unlocked.`,
    );
  }

  const streak = document.querySelector("[data-streak]");
  if (streak) {
    const days = streakLength(readDates());
    streak.textContent = days === 1 ? "Streak: 1 day" : `Streak: ${days} days`;
  }

  const button = document.querySelector("[data-mark-done]");
  if (button) {
    const day = Number(document.body.dataset.day);
    const on = done.has(day);
    button.setAttribute("aria-pressed", on ? "true" : "false");
    button.textContent = on ? "Marked done" : "Mark this day done";
  }

  const cont = document.querySelector("[data-continue]");
  if (cont) {
    const openDays = [...document.querySelectorAll("[data-open='true']")]
      .map((el) => Number(el.dataset.day))
      .sort((a, b) => a - b);
    const pending = openDays.find((day) => !done.has(day));
    const target = pending ?? openDays[openDays.length - 1];
    if (target) {
      cont.hidden = false;
      cont.href = dayHref(target);
      cont.textContent = pending
        ? `Continue with day ${pending}`
        : "Review the latest open lesson";
    }
  }
}

function applySearch(query) {
  const needle = query.trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll(".day").forEach((el) => {
    const haystack = el.dataset.search || "";
    const match = needle.length === 0 || haystack.includes(needle);
    el.hidden = !match;
    if (match) visible += 1;
  });
  document.querySelectorAll(".week").forEach((week) => {
    const any = [...week.querySelectorAll(".day")].some((day) => !day.hidden);
    week.hidden = needle.length > 0 && !any;
  });
  const empty = document.querySelector("[data-search-empty]");
  if (empty) empty.hidden = visible > 0;
}

function loadLessonNote() {
  const field = document.querySelector("[data-lesson-note]");
  if (!field) return;
  const day = String(document.body.dataset.day || "");
  const notes = readNotes();
  field.value = typeof notes[day] === "string" ? notes[day] : "";
}

function saveLessonNote(value) {
  const day = String(document.body.dataset.day || "");
  if (!day) return;
  const notes = readNotes();
  if (value.trim()) notes[day] = value;
  else delete notes[day];
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  const status = document.querySelector("[data-note-status]");
  if (status) status.textContent = value.trim() ? "Note saved in this browser." : "";
}

async function copyCode(button) {
  const figure = button.closest("figure");
  const code = figure?.querySelector("code");
  if (!code) return;
  const text = code.textContent || "";
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Copy failed";
  }
  window.setTimeout(() => {
    button.textContent = "Copy";
  }, 1500);
}

function backupPayload() {
  return {
    version: 1,
    done: [...readDone()].sort((a, b) => a - b),
    dates: readDates(),
    notes: readNotes(),
    practice: readJson(PRACTICE_KEY, {}),
    journal: readJson(JOURNAL_KEY, []),
  };
}

function validBackup(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return false;
  if (data.version !== 1) return false;
  if (!Array.isArray(data.done) || data.done.some((n) => !Number.isInteger(n) || n < 1 || n > 90)) {
    return false;
  }
  if (
    !Array.isArray(data.dates) ||
    data.dates.some((value) => typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
  ) {
    return false;
  }
  if (!data.notes || typeof data.notes !== "object" || Array.isArray(data.notes)) return false;
  for (const [key, value] of Object.entries(data.notes)) {
    const day = Number(key);
    if (!Number.isInteger(day) || day < 1 || day > 90 || typeof value !== "string") return false;
  }
  if (!data.practice || typeof data.practice !== "object" || Array.isArray(data.practice)) return false;
  for (const value of Object.values(data.practice)) {
    if (!value || typeof value !== "object" || typeof value.ok !== "boolean") return false;
  }
  if (!Array.isArray(data.journal)) return false;
  return data.journal.every(
    (item) => item && typeof item.text === "string" && typeof item.at === "string",
  );
}

function setBackupStatus(text) {
  const status = document.querySelector("[data-backup-status]");
  if (status) status.textContent = text;
}

function exportProgress() {
  const blob = new Blob([JSON.stringify(backupPayload(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "typescript-slowly-progress.json";
  link.click();
  URL.revokeObjectURL(url);
  setBackupStatus("Progress file downloaded.");
}

function importProgress(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || ""));
      if (!validBackup(data)) {
        setBackupStatus("That file is not a progress export from this course.");
        return;
      }
      localStorage.setItem(DONE_KEY, JSON.stringify([...new Set(data.done)].sort((a, b) => a - b)));
      localStorage.setItem(DATES_KEY, JSON.stringify([...new Set(data.dates)].sort()));
      localStorage.setItem(NOTES_KEY, JSON.stringify(data.notes));
      localStorage.setItem(PRACTICE_KEY, JSON.stringify(data.practice));
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(data.journal));
      setBackupStatus("Progress imported.");
      refresh();
    } catch {
      setBackupStatus("That file could not be read.");
    }
  };
  reader.readAsText(file);
}

document.addEventListener("click", (event) => {
  const copy = event.target.closest("[data-copy]");
  if (copy) {
    copyCode(copy);
    return;
  }

  const mark = event.target.closest("[data-mark-done]");
  if (mark) {
    const day = Number(document.body.dataset.day);
    const done = readDone();
    if (done.has(day)) done.delete(day);
    else {
      done.add(day);
      recordStudyDay();
    }
    writeDone(done);
    refresh();
    return;
  }

  const reset = event.target.closest("[data-reset-progress]");
  if (reset && window.confirm("Clear the checkmarks stored in this browser?")) {
    localStorage.removeItem(DONE_KEY);
    refresh();
    return;
  }

  const exportButton = event.target.closest("[data-export]");
  if (exportButton) exportProgress();
});

document.addEventListener("input", (event) => {
  const search = event.target.closest("[data-lesson-search]");
  if (search) applySearch(search.value);

  const note = event.target.closest("[data-lesson-note]");
  if (note) saveLessonNote(note.value);
});

document.addEventListener("change", (event) => {
  const input = event.target.closest("[data-import]");
  if (input && input.files && input.files[0]) {
    importProgress(input.files[0]);
    input.value = "";
  }
});

function currentTheme() {
  return document.documentElement.dataset.theme === "night" ? "night" : "day";
}

function applyTheme(theme) {
  if (theme === "night") document.documentElement.dataset.theme = "night";
  else delete document.documentElement.dataset.theme;
  localStorage.setItem(THEME_KEY, theme);
  const button = document.querySelector("[data-theme-toggle]");
  if (button) {
    const night = theme === "night";
    button.setAttribute("aria-pressed", night ? "true" : "false");
    button.textContent = night ? "Day mode" : "Night mode";
  }
}

document.addEventListener("click", (event) => {
  const toggle = event.target.closest("[data-theme-toggle]");
  if (!toggle) return;
  applyTheme(currentTheme() === "night" ? "day" : "night");
});

applyTheme(currentTheme());
loadLessonNote();
refresh();
