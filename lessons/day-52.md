---
day: 52
week: 8
title: import type
summary: An import that is erased completely, and the verbatimModuleSyntax flag that forces you to say so.
minutes: 25
---

A type alias or an interface is erased. Importing it with a normal `import` can still be emitted as a JavaScript import if the compiler cannot prove the name is type-only. A leftover import of a type-only binding is a runtime error, or a useless import, depending on the settings. `import type` says "this import is types only. Delete it from the JavaScript."

```ts
// @file student.ts
export interface Student {
  name: string;
  score: number;
}

export function passed(student: Student): boolean {
  return student.score >= 60;
}

// @file main.ts
import { passed } from "./student.js";
import type { Student } from "./student.js";

const ada: Student = { name: "Ada", score: 80 };
console.log(passed(ada));
```

`passed` is a value. It stays. `Student` is a type. `import type` guarantees the emitted `main.js` does not try to import `Student`.

You can also write `import { passed, type Student } from "./student.js"`. The inline `type` modifier marks one name. Use that when a file imports values and types from the same module. Use a separate `import type` line when the file imports only types.

`verbatimModuleSyntax`, which `tsc --init` turns on, makes this mandatory. A type imported as a value is an error. Our checker for the course does not enable the flag yet, so a sloppy import might still typecheck here. Write `import type` anyway. Week 12 turns the flag on, and your imports will already be honest.

Do not use `import type` for a function or a class you call. Those are values. The import must remain.

> **From Java.** There is no separate import for a compile-time-only name, because the class file exists either way. TypeScript's types do not exist at runtime. The import has to say so, or the emitted JavaScript may refer to a binding that was never there.

> **From Python.** `from typing import ...` is a similar "this is for the checker" import, except those names really exist at runtime unless you guard them. `import type` is stricter. The binding is gone in the output.

## Exercise

`models.ts` exports an interface `Task` and a function `openCount(tasks: readonly Task[]): number`. `main.ts` should import the function as a value and the interface as a type, build one open task and one done task, and log the count. A task is `{ title: string; done: boolean }`.

<details>
<summary>Hint</summary>

`openCount` can filter and return the length. The type import can be inline: `import { openCount, type Task } from "./models.js"`.

</details>

<details>
<summary>Answer</summary>

```ts
// @file models.ts
export interface Task {
  title: string;
  done: boolean;
}

export function openCount(tasks: readonly Task[]): number {
  return tasks.filter((task) => !task.done).length;
}

// @file main.ts
import { openCount, type Task } from "./models.js";

const tasks: readonly Task[] = [
  { title: "read", done: true },
  { title: "exercise", done: false },
];
console.log(openCount(tasks));
```

If you delete `type` and the project later enables `verbatimModuleSyntax`, this import becomes an error on `Task`. The runtime behavior does not change either way, until a setting emits the import and Node fails to find a value named `Task`. The annotation prevents that class of failure.

</details>

## Sources

- [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html) covers type-only imports and exports.
- [`verbatimModuleSyntax`](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax) is the flag that makes the annotation mandatory. TypeScript 7's `tsc --init` includes it.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/) on modules separates the type layer from the loader. `import type` is that separation written in the import.
