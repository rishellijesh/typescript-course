(() => {
const STORAGE_KEY = "typescript-slowly-lesson-checks";

function readDone() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? new Set(data.filter((day) => Number.isInteger(day))) : new Set();
  } catch {
    return new Set();
  }
}

function escapeText(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const check = JSON.parse(document.getElementById("lesson-check").textContent);
const root = document.querySelector("[data-check-root]");
const choices = check.choices
  .map(
    (choice, index) =>
      `<li><button type="button" data-check-choice="${index}">${escapeText(choice)}</button></li>`,
  )
  .join("");

root.innerHTML = `<article class="q">
  <h3>${escapeText(check.prompt)}</h3>
  <ul class="choices">${choices}</ul>
  <p class="q-result" data-check-result hidden></p>
</article>`;

function show(ok, text) {
  const result = document.querySelector("[data-check-result]");
  result.hidden = false;
  result.textContent = text;
  result.classList.toggle("is-ok", ok);
  result.classList.toggle("is-bad", !ok);
}

if (readDone().has(check.day)) {
  show(true, `Already checked. ${check.why}`);
}

root.addEventListener("click", (event) => {
  const button = event.target.closest("[data-check-choice]");
  if (!button) return;
  const ok = Number(button.dataset.checkChoice) === check.answer;
  show(ok, ok ? `Correct. ${check.why}` : `Not that one. ${check.why}`);
  if (!ok) return;
  const done = readDone();
  done.add(check.day);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...done].sort((a, b) => a - b)));
});
})();
