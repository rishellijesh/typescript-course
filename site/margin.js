(() => {
  const NOTES = [
    { kind: "command", label: "Command", text: "tsc --init writes a starter tsconfig.json." },
    { kind: "command", label: "Command", text: "tsc --noEmit checks the types and writes no JavaScript." },
    { kind: "command", label: "Command", text: "tsc --watch checks again when a file changes." },
    { kind: "command", label: "Command", text: "npx tsc runs the TypeScript installed in this project." },
    { kind: "command", label: "Command", text: "tsc --version prints the compiler version." },
    { kind: "command", label: "Command", text: "tsc -p tsconfig.json compiles the project that file describes." },
    { kind: "tip", label: "Tip", text: "Read a diagnostic from the top: the file, the line, then the sentence." },
    { kind: "tip", label: "Tip", text: "unknown makes you check the value. any turns the checker off." },
    { kind: "tip", label: "Tip", text: "Types are erased. The checks happen before the program runs." },
    { kind: "tip", label: "Tip", text: "strict is on by default in TypeScript 7. The checker is meant to be picky." },
    { kind: "trick", label: "Trick", text: "const name = \"Bit\" keeps the type \"Bit\". let name = \"Bit\" widens it to string." },
    { kind: "trick", label: "Trick", text: "Narrow a union before you use it. typeof or in tells the checker which branch you are on." },
    { kind: "trick", label: "Trick", text: "tsc --noEmit --watch keeps the types honest while you edit." },
    { kind: "trick", label: "Trick", text: "If a value might be missing, check it before you read a property." },
    { kind: "joke", label: "Joke", text: "JavaScript walked into a bar. TypeScript asked to see the menu first." },
    { kind: "joke", label: "Joke", text: "I used any. The checker took the day off." },
    { kind: "joke", label: "Joke", text: "Why did the union feel calm? Someone finally narrowed it." },
    { kind: "joke", label: "Joke", text: "My program compiled. The types and I are on speaking terms again." },
    { kind: "joke", label: "Joke", text: "as any is a magic word. The checker pretends it did not hear you." },
    { kind: "joke", label: "Joke", text: "TypeScript does not run your code. It just reads it and raises an eyebrow." },
  ];

  const root = document.querySelector("[data-margin-notes]");
  if (!root) return;

  const slots = [...root.querySelectorAll("[data-margin-slot]")];
  const strip = document.querySelector("[data-margin-strip]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const START = [0, 6, 14, 1, 11, 16];
  let cursor = 17;
  let stripIndex = 0;
  let slotCursor = 0;

  function noteAt(index) {
    return NOTES[index % NOTES.length];
  }

  function paint(slot, note) {
    slot.dataset.kind = note.kind;
    const label = slot.querySelector("[data-margin-label]");
    const text = slot.querySelector("[data-margin-text]");
    if (label) label.textContent = note.label;
    if (text) text.textContent = note.text;
  }

  function paintStrip() {
    if (!strip) return;
    const note = noteAt(stripIndex);
    strip.dataset.kind = note.kind;
    strip.textContent = `${note.label}: ${note.text}`;
  }

  function fill() {
    slots.forEach((slot, index) => paint(slot, noteAt(START[index] ?? index)));
    paintStrip();
  }

  fill();

  if (reduceMotion.matches || slots.length === 0) return;

  window.setInterval(() => {
    const slot = slots[slotCursor % slots.length];
    slotCursor += 1;
    paint(slot, noteAt(cursor));
    cursor += 1;
    stripIndex = (stripIndex + 1) % NOTES.length;
    paintStrip();
  }, 8000);
})();
