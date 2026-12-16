---
day: 51
week: 8
title: Named exports and default exports
summary: Named exports stay stable when a file grows. A default export is one anonymous thing per file.
minutes: 20
---

A file may export several names. Importers pick the ones they need, and they can rename on the way in.

```ts
// @file grades.ts
export function passed(score: number): boolean {
  return score >= 60;
}

export function letter(score: number): string {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  return "C";
}

// @file main.ts
import { letter, passed as didPass } from "./grades.js";

console.log(didPass(70));
console.log(letter(91));
```

The name at the export is the name in the contract. Renaming at the import (`passed as didPass`) is local. It does not change the module. Prefer this style. A reader can search for `export function letter` and find the definition. A file can grow a second function without a redesign.

A default export is a single unnamed export.

```ts
// @file greet.ts
export default function greet(name: string): string {
  return `Hello, ${name}`;
}

// @file main.ts
import greet from "./greet.js";

console.log(greet("Ada"));
```

The importer chooses the local name. Two files can import the same default under different names, and search gets harder. Use a default when a file truly has one thing (a page component, in a React codebase that expects it). Use named exports for everything in this course. You will read both.

`export { passed, letter }` at the bottom of a file is the same as exporting at the declaration. Either style is fine. Exporting at the declaration is harder to forget.

Do not default-export an object full of functions to simulate a namespace. Named exports are already a namespace: the module.

> **From Java.** There is no default export. Every public type has a name. Named exports match that expectation. A default export is closer to "the one public class in this file, and you may call it whatever you want," which Java does not allow.

> **From Python.** `from grades import letter` is a named import. Python has no default export. A module-level function is just a name in the module.

## Exercise

Write `format.ts` with two named exports, `percent(score: number): string` and `passed(score: number): boolean`. `percent` can return `` `${score}%` ``. Import both into `main.ts` and log them for `80`. No default export.

<details>
<summary>Hint</summary>

Two `export function` declarations. One import line with both names. The path ends in `.js`.

</details>

<details>
<summary>Answer</summary>

```ts
// @file format.ts
export function percent(score: number): string {
  return `${score}%`;
}

export function passed(score: number): boolean {
  return score >= 60;
}

// @file main.ts
import { passed, percent } from "./format.js";

console.log(percent(80));
console.log(passed(80));
```

Adding a third function later does not change this import. That stability is why the file did not use a default export. Callers who need the new function add its name. Callers who do not are left alone.

</details>

## Sources

- [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html) shows named and default exports.
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) uses exports in its short example. The preference for named exports is this course's, and it matches a lot of current TypeScript style.
- [Learning TypeScript](https://www.learningtypescript.com/) covers both forms. Default exports are not wrong. They are easy to overuse on a first project.
