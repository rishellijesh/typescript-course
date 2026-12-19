const KEYWORDS = new Set(
  `as assert asserts async await break case catch class const continue debugger declare default delete do else enum export extends false finally for from function get if implements import in infer instanceof interface is keyof let module namespace never new null of package private protected public readonly return satisfies set static super switch this throw true try type typeof undefined unique using var void while with yield`.split(
    " ",
  ),
);

export function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function highlightTypeScript(code) {
  let html = "";
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < code.length && /\s/.test(code[j])) j += 1;
      html += escapeHtml(code.slice(i, j));
      i = j;
      continue;
    }
    if (code.startsWith("//", i)) {
      const j = code.indexOf("\n", i);
      const end = j < 0 ? code.length : j;
      html += `<span class="cm">${escapeHtml(code.slice(i, end))}</span>`;
      i = end;
      continue;
    }
    if (code.startsWith("/*", i)) {
      const j = code.indexOf("*/", i + 2);
      const end = j < 0 ? code.length : j + 2;
      html += `<span class="cm">${escapeHtml(code.slice(i, end))}</span>`;
      i = end;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === "\\") {
          j += 2;
          continue;
        }
        if (code[j] === ch) {
          j += 1;
          break;
        }
        j += 1;
      }
      html += `<span class="str">${escapeHtml(code.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      const match = /^(?:0x[0-9a-fA-F]+|\d[\d_]*(?:\.\d[\d_]*)?)/.exec(code.slice(i));
      if (match) {
        html += `<span class="num">${escapeHtml(match[0])}</span>`;
        i += match[0].length;
        continue;
      }
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < code.length && /[\w$]/.test(code[j])) j += 1;
      const word = code.slice(i, j);
      html += KEYWORDS.has(word)
        ? `<span class="kw">${escapeHtml(word)}</span>`
        : escapeHtml(word);
      i = j;
      continue;
    }
    html += escapeHtml(ch);
    i += 1;
  }
  return html;
}

function inline(text) {
  const codes = [];
  const slotted = text.replaceAll(/`([^`]+)`/g, (_, code) => {
    codes.push(code);
    return `\u0000${codes.length - 1}\u0000`;
  });
  let html = escapeHtml(slotted);
  html = html.replaceAll(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    if (!/^(https?:\/\/|\/|\.\/|\.\.\/|#)/.test(url)) return label;
    return `<a href="${escapeHtml(url)}">${label}</a>`;
  });
  html = html.replaceAll(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replaceAll(/(^|[\s(])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  html = html.replaceAll(/\u0000(\d+)\u0000/g, (_, index) => {
    return `<code>${escapeHtml(codes[Number(index)])}</code>`;
  });
  return html;
}

function slug(text) {
  return text
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "");
}

function splitFiles(code) {
  const lines = code.split("\n");
  if (!lines.some((line) => line.startsWith("// @file "))) {
    return [{ name: "", body: code.replace(/\n$/, "") }];
  }
  const files = [];
  let current = null;
  for (const line of lines) {
    if (line.startsWith("// @file ")) {
      if (current) files.push(current);
      current = { name: line.slice("// @file ".length).trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) files.push(current);
  return files.map((file) => ({
    name: file.name,
    body: file.lines.join("\n").replace(/\n$/, ""),
  }));
}

function captionFor(lang) {
  if (lang === "ts-error") return "Rejected by the type checker";
  if (lang === "ts" || lang === "typescript") return "TypeScript";
  if (lang === "json") return "JSON";
  if (lang === "bash") return "Shell";
  return "Code";
}

function renderCode(lang, code) {
  const display = lang === "ts-error" ? "ts" : lang;
  const highlight = display === "ts" || display === "typescript";
  const caption = captionFor(lang);
  return splitFiles(code)
    .map((file) => {
      const bits = [`<span>${escapeHtml(caption)}</span>`];
      if (file.name) bits.push(`<span class="file">${escapeHtml(file.name)}</span>`);
      bits.push(`<button type="button" class="copy-button" data-copy>Copy</button>`);
      const body = highlight ? highlightTypeScript(file.body) : escapeHtml(file.body);
      return `<figure class="code${lang === "ts-error" ? " is-error" : ""}">
<figcaption>${bits.join("")}</figcaption>
<pre><code>${body}</code></pre>
</figure>`;
    })
    .join("\n");
}

export function renderMarkdown(markdown) {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  let html = "";
  let i = 0;
  const paragraph = [];

  function flushParagraph() {
    if (paragraph.length === 0) return;
    html += `<p>${inline(paragraph.join(" "))}</p>\n`;
    paragraph.length = 0;
  }

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      flushParagraph();
      const lang = line.slice(3).trim() || "text";
      const body = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        body.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      html += `${renderCode(lang, body.join("\n"))}\n`;
      continue;
    }
    if (line.trim() === "") {
      flushParagraph();
      i += 1;
      continue;
    }
    const trimmed = line.trim();
    if (trimmed === "<details>" || trimmed === "</details>") {
      flushParagraph();
      html += `${trimmed}\n`;
      i += 1;
      continue;
    }
    if (/^<summary>[^<]*<\/summary>$/.test(trimmed)) {
      flushParagraph();
      html += `${trimmed}\n`;
      i += 1;
      continue;
    }
    const heading = /^(#{2,3})\s+(.*)$/.exec(line);
    if (heading) {
      flushParagraph();
      const level = heading[1].length;
      const text = heading[2].trim();
      html += `<h${level} id="${slug(text)}">${inline(text)}</h${level}>\n`;
      i += 1;
      continue;
    }
    if (line.startsWith("> ")) {
      flushParagraph();
      const quote = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quote.push(lines[i].slice(2));
        i += 1;
      }
      html += `<blockquote><p>${inline(quote.join(" "))}</p></blockquote>\n`;
      continue;
    }
    if (/^[-*] /.test(line)) {
      flushParagraph();
      html += "<ul>\n";
      while (i < lines.length && /^[-*] /.test(lines[i])) {
        html += `<li>${inline(lines[i].slice(2))}</li>\n`;
        i += 1;
      }
      html += "</ul>\n";
      continue;
    }
    if (/^\d+\. /.test(line)) {
      flushParagraph();
      html += "<ol>\n";
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        html += `<li>${inline(lines[i].replace(/^\d+\. /, ""))}</li>\n`;
        i += 1;
      }
      html += "</ol>\n";
      continue;
    }
    if (line.startsWith("|") && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      flushParagraph();
      const splitRow = (row) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());
      const header = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      html += "<table>\n<thead><tr>";
      html += header.map((cell) => `<th>${inline(cell)}</th>`).join("");
      html += "</tr></thead>\n<tbody>\n";
      for (const row of rows) {
        html += `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join("")}</tr>\n`;
      }
      html += "</tbody></table>\n";
      continue;
    }
    paragraph.push(line.trim());
    i += 1;
  }
  flushParagraph();
  return html;
}

export function extractFences(markdown) {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const fences = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].startsWith("```")) continue;
    const lang = lines[i].slice(3).trim() || "text";
    const body = [];
    i += 1;
    const start = i;
    while (i < lines.length && !lines[i].startsWith("```")) {
      body.push(lines[i]);
      i += 1;
    }
    fences.push({ lang, code: body.join("\n"), line: start });
  }
  return fences;
}
