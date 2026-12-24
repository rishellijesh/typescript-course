const STORAGE_KEY = "typescript-slowly-errors";

function readScore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

function writeScore(score) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(score));
}

function escapeText(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const bank = JSON.parse(document.getElementById("error-bank").textContent);
const score = readScore();

function renderReview() {
  const list = document.querySelector("[data-error-review]");
  const empty = document.querySelector("[data-error-review-empty]");
  const misses = bank.filter((item) => score[item.id] && score[item.id].ok === false);
  list.replaceChildren();
  empty.hidden = misses.length > 0;
  for (const miss of misses) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${miss.id}`;
    link.textContent = miss.prompt;
    item.append(link);
    list.append(item);
  }
  const passed = bank.filter((item) => score[item.id] && score[item.id].ok).length;
  document.querySelector("[data-error-summary]").textContent =
    `${passed} of ${bank.length} diagnostics read correctly in this browser`;
}

document.querySelector("[data-error-list]").innerHTML = bank
  .map((item, index) => {
    const choices = item.choices
      .map(
        (choice, choiceIndex) =>
          `<li><button type="button" data-error="${item.id}" data-choice="${choiceIndex}">${escapeText(choice)}</button></li>`,
      )
      .join("");
    return `<article class="q" id="${item.id}">
      <p class="kicker">Diagnostic ${index + 1}</p>
      <pre class="diagnostic"><code>${escapeText(item.diagnostic)}</code></pre>
      <h3>${escapeText(item.prompt)}</h3>
      <ul class="choices">${choices}</ul>
      <p class="q-result" data-result="${item.id}" hidden></p>
    </article>`;
  })
  .join("");

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-error]");
  if (!button || button.dataset.choice === undefined) return;
  const item = bank.find((entry) => entry.id === button.dataset.error);
  const ok = Number(button.dataset.choice) === item.answer;
  score[item.id] = { ok };
  writeScore(score);
  const result = document.querySelector(`[data-result="${item.id}"]`);
  result.hidden = false;
  result.textContent = ok ? `Correct. ${item.why}` : `Not that one. ${item.why}`;
  result.classList.toggle("is-ok", ok);
  result.classList.toggle("is-bad", !ok);
  renderReview();
});

renderReview();
