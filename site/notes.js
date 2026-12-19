const STORAGE_KEY = "typescript-slowly-journal";
const MAX_NOTES = 100;
const MAX_LENGTH = 500;

function readNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(data)) return [];
    return data.filter(
      (item) =>
        item &&
        typeof item.text === "string" &&
        typeof item.at === "string" &&
        item.text.trim().length > 0,
    );
  } catch {
    return [];
  }
}

function writeNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes.slice(-MAX_NOTES)));
}

function formatTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function render() {
  const list = document.querySelector("[data-notes-list]");
  const notes = readNotes();
  list.replaceChildren();
  if (notes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "quiet";
    empty.textContent = "No notes in this browser yet.";
    list.append(empty);
    return;
  }
  for (const note of notes) {
    const item = document.createElement("article");
    item.className = "note-card";
    const meta = document.createElement("p");
    meta.className = "note-meta";
    meta.textContent = formatTime(note.at);
    const text = document.createElement("p");
    text.textContent = note.text;
    item.append(meta, text);
    list.append(item);
  }
}

const form = document.querySelector("[data-notes-form]");
const field = document.querySelector("[data-notes-input]");
const status = document.querySelector("[data-notes-status]");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = field.value.trim();
  if (!text) {
    status.textContent = "Write something first.";
    return;
  }
  if (text.length > MAX_LENGTH) {
    status.textContent = `Keep it under ${MAX_LENGTH} characters.`;
    return;
  }
  const notes = readNotes();
  notes.push({ text, at: new Date().toISOString() });
  writeNotes(notes);
  field.value = "";
  status.textContent = "Saved in this browser.";
  render();
});

document.querySelector("[data-notes-clear]").addEventListener("click", () => {
  if (!window.confirm("Clear the notes stored in this browser?")) return;
  localStorage.removeItem(STORAGE_KEY);
  status.textContent = "";
  render();
});

render();
