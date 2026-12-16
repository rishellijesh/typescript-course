---
day: 50
week: 8
title: Files as modules
summary: A file with an import or export is a module. Other files see only what it exports.
minutes: 25
---

A TypeScript file that imports or exports is a module. Names in the file are local unless they are exported. Another file uses them with an import. This is JavaScript's module system. TypeScript checks it.

With `"module": "nodenext"` from day 5, an import path is the path the runtime will load, including the `.js` extension, even though the source file is `.ts`. The compiler rewrites nothing about that specifier. You write the JavaScript name.

```ts
// @file grade.ts
export function passed(score: number): boolean {
  return score >= 60;
}

// @file main.ts
import { passed } from "./grade.js";

console.log(passed(80));
```

`export` puts `passed` on the module's public surface. `import { passed }` takes that name. A function you do not export is invisible to `main.ts`. Privacy, at file scale, is "do not export it." You do not need a class for that.

There is no `namespace` in this course's code. You may see `namespace` in old TypeScript and in some declaration files. It is a prefix object, not a module boundary. New programs use files and `export`. The `module` keyword as a way to declare a namespace is rejected by TypeScript 7.

Running this in Node, once it is compiled to `dist`, depends on the package being an ES module (`"type": "module"` in `package.json`) because `nodenext` emits ESM when the package says so. The typecheck does not run the file. Day 5's `npx tsc` writes the JavaScript. `node dist/main.js` runs it, if `package.json` says the project is a module.

> **From Java.** A public class in a named package is the cousin. The file, not the directory name, is the boundary you will feel every day. There is no classpath. The import path is a relative URL-like string.

> **From Python.** `from grade import passed` is the cousin of `import { passed } from "./grade.js"`. Python does not put `.py` in the import. Node, under this setting, wants the extension the loader will open. That single difference causes more module errors than any type.

## Exercise

Split a tiny program in your head, then write it as two snippets in one answer using the `@file` comments. `stats.ts` exports `average(values: readonly number[]): number`. `main.ts` imports it and logs `average([2, 4])`. The import path must end in `.js`.

<details>
<summary>Hint</summary>

Empty input returns `0`. The import uses `./stats.js` even though the file on disk, in source, is `stats.ts`.

</details>

<details>
<summary>Answer</summary>

```ts
// @file stats.ts
export function average(values: readonly number[]): number {
  if (values.length === 0) return 0;
  let total = 0;
  for (const value of values) total += value;
  return total / values.length;
}

// @file main.ts
import { average } from "./stats.js";

console.log(average([2, 4]));
```

`main.ts` cannot see a helper you left unexported in `stats.ts`. If `average` needs a private `total` function, leave it unexported. That is the module boundary.

</details>

## Sources

- [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html) is the handbook chapter for this week.
- [The module option](https://www.typescriptlang.org/tsconfig/#module) documents `nodenext`, including the `.js` specifier rule.
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) notes that the old `module` keyword in namespace declarations is no longer accepted. Files and `export` are the supported boundary.
