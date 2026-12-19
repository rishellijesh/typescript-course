function normalize(value) {
  return value
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "")
    .replace(/\s+/g, "")
    .replace(/;+/g, "");
}

function readScore() {
  try {
    const raw = localStorage.getItem("typescript-slowly-practice");
    const data = raw ? JSON.parse(raw) : {};
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

function writeScore(score) {
  localStorage.setItem("typescript-slowly-practice", JSON.stringify(score));
}

function bank() {
  const node = document.getElementById("practice-bank");
  return JSON.parse(node.textContent);
}

function updateSummary(data, score) {
  const total = data.mcq.length + data.code.length + data.interview.length;
  const done = Object.values(score).filter((item) => item && item.ok).length;
  const summary = document.querySelector("[data-practice-summary]");
  if (summary) summary.textContent = `${done} of ${total} checks passed in this browser`;
}

function reviewItems(data, score) {
  const misses = [];
  for (const item of data.mcq) {
    if (score[item.id] && score[item.id].ok === false) {
      misses.push({ id: item.id, label: item.prompt });
    }
  }
  for (const item of data.code) {
    if (score[item.id] && score[item.id].ok === false) {
      misses.push({ id: item.id, label: item.prompt });
    }
  }
  return misses;
}

function renderReview(data, score) {
  const list = document.querySelector("[data-review-list]");
  const empty = document.querySelector("[data-review-empty]");
  if (!list || !empty) return;
  const misses = reviewItems(data, score);
  list.replaceChildren();
  empty.hidden = misses.length > 0;
  for (const miss of misses) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${miss.id}`;
    link.textContent = miss.label;
    item.append(link);
    list.append(item);
  }
}

function renderMcq(items) {
  return items
    .map((item, index) => {
      const choices = item.choices
        .map(
          (choice, choiceIndex) =>
            `<li><button type="button" data-mcq="${item.id}" data-choice="${choiceIndex}">${escapeText(choice)}</button></li>`,
        )
        .join("");
      return `<article class="q" id="${item.id}">
        <p class="kicker">Question ${index + 1}</p>
        <h3>${escapeText(item.prompt)}</h3>
        <ul class="choices">${choices}</ul>
        <p class="q-result" data-result="${item.id}" hidden></p>
      </article>`;
    })
    .join("");
}

function renderCode(items) {
  return items
    .map(
      (item, index) => `<article class="q" id="${item.id}">
        <p class="kicker">Task ${index + 1}</p>
        <h3>${escapeText(item.prompt)}</h3>
        <textarea data-code="${item.id}" rows="6" spellcheck="false" aria-label="${escapeText(item.prompt)}"></textarea>
        <div class="q-actions">
          <button type="button" class="button" data-check-code="${item.id}">Check</button>
        </div>
        <p class="q-result" data-result="${item.id}" hidden></p>
        <pre class="q-solution" data-solution="${item.id}" hidden><code></code></pre>
      </article>`,
    )
    .join("");
}

function renderInterview(items) {
  return items
    .map((item, index) => {
      const listens = item.listens.map((line) => `<li>${escapeText(line)}</li>`).join("");
      return `<article class="q" id="${item.id}">
        <p class="kicker">Interview ${index + 1}</p>
        <h3>${escapeText(item.prompt)}</h3>
        <label class="answer-label" for="answer-${item.id}">Your answer</label>
        <textarea id="answer-${item.id}" data-interview="${item.id}" rows="5" aria-label="${escapeText(item.prompt)}"></textarea>
        <div class="q-actions">
          <button type="button" class="button" data-show-interview="${item.id}">Show what they listen for</button>
          <button type="button" class="text-button" data-mark-interview="${item.id}">I can answer this</button>
        </div>
        <div class="q-model" data-model="${item.id}" hidden>
          <p><strong>An interviewer is listening for:</strong></p>
          <ul>${listens}</ul>
          <p>${escapeText(item.model)}</p>
        </div>
        <p class="q-result" data-result="${item.id}" hidden></p>
      </article>`;
    })
    .join("");
}

function escapeText(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setResult(id, ok, text) {
  const node = document.querySelector(`[data-result="${id}"]`);
  if (!node) return;
  node.hidden = false;
  node.textContent = text;
  node.classList.toggle("is-ok", ok);
  node.classList.toggle("is-bad", !ok);
}

function setup(data) {
  const score = readScore();
  document.querySelector("[data-mcq]").innerHTML = renderMcq(data.mcq);
  document.querySelector("[data-code]").innerHTML = renderCode(data.code);
  document.querySelector("[data-interview]").innerHTML = renderInterview(data.interview);
  updateSummary(data, score);
  renderReview(data, score);

  document.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-mcq]");
    if (choice && choice.dataset.choice !== undefined) {
      const item = data.mcq.find((entry) => entry.id === choice.dataset.mcq);
      const picked = Number(choice.dataset.choice);
      const ok = picked === item.answer;
      score[item.id] = { ok };
      writeScore(score);
      setResult(item.id, ok, ok ? `Correct. ${item.why}` : `Not that one. ${item.why}`);
      updateSummary(data, score);
      renderReview(data, score);
      return;
    }

    const check = event.target.closest("[data-check-code]");
    if (check) {
      const item = data.code.find((entry) => entry.id === check.dataset.checkCode);
      const field = document.querySelector(`[data-code="${item.id}"]`);
      const attempt = normalize(field.value);
      const ok = item.accept.some((accepted) => normalize(accepted) === attempt);
      score[item.id] = { ok };
      writeScore(score);
      setResult(
        item.id,
        ok,
        ok ? "That matches." : "Not yet. Compare it with the solution under this box.",
      );
      const solution = document.querySelector(`[data-solution="${item.id}"]`);
      solution.hidden = false;
      solution.querySelector("code").textContent = item.solution;
      updateSummary(data, score);
      renderReview(data, score);
      return;
    }

    const show = event.target.closest("[data-show-interview]");
    if (show) {
      const panel = document.querySelector(`[data-model="${show.dataset.showInterview}"]`);
      panel.hidden = false;
      return;
    }

    const mark = event.target.closest("[data-mark-interview]");
    if (mark) {
      const id = mark.dataset.markInterview;
      const field = document.querySelector(`[data-interview="${id}"]`);
      if (field.value.trim().length < 40) {
        setResult(id, false, "Write a few sentences first. Forty characters is the minimum.");
        return;
      }
      score[id] = { ok: true };
      writeScore(score);
      setResult(id, true, "Marked as an answer you can give. Read the notes and see what you skipped.");
      document.querySelector(`[data-model="${id}"]`).hidden = false;
      updateSummary(data, score);
    }
  });
}

setup(bank());
