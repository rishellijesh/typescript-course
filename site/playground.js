const codeField = document.querySelector("[data-playground-code]");
const status = document.querySelector("[data-playground-status]");
const output = document.querySelector("[data-playground-output]");
const outputCode = output.querySelector("code");

let libFiles = null;

async function loadLibs() {
  if (libFiles) return libFiles;
  const base = new URL("assets/ts/lib/", window.location.href);
  const manifest = await fetch(new URL("index.json", base));
  if (!manifest.ok) throw new Error("Could not load the checker library list.");
  const names = await manifest.json();
  const entries = await Promise.all(
    names.map(async (name) => {
      const response = await fetch(new URL(name, base));
      if (!response.ok) throw new Error(`Could not load ${name}`);
      return [name, await response.text()];
    }),
  );
  libFiles = new Map(entries);
  return libFiles;
}

function show(ok, text, detail) {
  status.textContent = text;
  status.classList.toggle("is-ok", ok);
  status.classList.toggle("is-bad", !ok);
  output.hidden = !detail;
  outputCode.textContent = detail || "";
}

async function check() {
  if (!window.ts) {
    show(false, "The checker did not load.", "");
    return;
  }
  status.textContent = "Checking…";
  const libs = await loadLibs();
  const ts = window.ts;
  const fileName = "playground.ts";
  const code = codeField.value;
  const files = new Map([[fileName, code], ...libs]);
  const options = {
    strict: true,
    target: ts.ScriptTarget.ES2025,
    module: ts.ModuleKind.ESNext,
    lib: ["lib.es2025.d.ts", "lib.dom.d.ts"],
    noEmitOnError: true,
  };
  const host = {
    getSourceFile(name, languageVersion) {
      const text = files.get(name);
      if (text === undefined) return undefined;
      return ts.createSourceFile(name, text, languageVersion, true);
    },
    getDefaultLibFileName: (opts) => ts.getDefaultLibFileName(opts),
    writeFile() {},
    getCurrentDirectory: () => "/",
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (name) => files.has(name),
    readFile: (name) => files.get(name),
    directoryExists: () => true,
    getDirectories: () => [],
    realpath: (name) => name,
  };
  const program = ts.createProgram([fileName], options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length > 0) {
    const lines = diagnostics.map((diagnostic) => {
      const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
      if (!diagnostic.file || diagnostic.start === undefined) return message;
      const point = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
      return `playground.ts:${point.line + 1}:${point.character + 1} - ${message}`;
    });
    show(false, `${diagnostics.length} type error${diagnostics.length === 1 ? "" : "s"}.`, lines.join("\n"));
    return;
  }
  const emitted = ts.transpileModule(code, {
    compilerOptions: { strict: true, target: ts.ScriptTarget.ES2025, module: ts.ModuleKind.ESNext },
  });
  show(true, "No type errors. This is the JavaScript the checker would emit.", emitted.outputText);
}

document.querySelector("[data-playground-check]").addEventListener("click", () => {
  check().catch((error) => {
    show(false, error instanceof Error ? error.message : "The checker failed.", "");
  });
});
