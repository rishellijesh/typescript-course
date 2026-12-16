const STORAGE_KEY = "typescript-slowly-done";

function readDone() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(data)) return new Set();
    return new Set(
      data.filter((n) => Number.isInteger(n) && n >= 1 && n <= 90),
    );
  } catch {
    return new Set();
  }
}

function writeDone(done) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([...done].sort((a, b) => a - b)),
  );
}

function dayHref(day) {
  const file = `day/${String(day).padStart(2, "0")}.html`;
  return document.body.dataset.page === "lesson" ? file : file;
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
    const markedOpen = [...document.querySelectorAll("[data-open='true']")].filter(
      (el) => done.has(Number(el.dataset.day)),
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

document.addEventListener("click", (event) => {
  const mark = event.target.closest("[data-mark-done]");
  if (mark) {
    const day = Number(document.body.dataset.day);
    const done = readDone();
    if (done.has(day)) done.delete(day);
    else done.add(day);
    writeDone(done);
    refresh();
    return;
  }

  const reset = event.target.closest("[data-reset-progress]");
  if (reset && window.confirm("Clear the checkmarks stored in this browser?")) {
    localStorage.removeItem(STORAGE_KEY);
    refresh();
  }
});

refresh();
