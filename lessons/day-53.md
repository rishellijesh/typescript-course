---
day: 53
week: 8
title: A folder layout you can live with
summary: Where to put source, output, and tests, and a barrel file you should not add on the first day.
minutes: 25
---

A small project needs a few decisions and then a long time of not revisiting them.

- `src/` holds TypeScript. `dist/` holds the JavaScript `tsc` emits. `dist/` is gitignored.
- One concept per file once the file no longer fits on a screen. Until then, a slightly long file is easier to follow than ten files with one function each.
- Imports go to the file that defines the name. Avoid a `src/index.ts` that re-exports everything ("a barrel") until you are publishing a library and you have a reason to hide internal paths. Barrels create cycles and make "where is this defined" a two-step search.
- Types that are only used in one file stay in that file. Types used by several files move to a name you can say out loud, such as `src/task.ts`, not `src/types.ts`. A `types.ts` becomes a junk drawer.
- Tests, when you add them, can sit next to the file (`task.test.ts`) or under `test/`. Pick one. This course does not install a test runner. The exercises are the tests. The layout still matters so a later runner has a place to go.

A cycle is file A importing B and file B importing A. TypeScript often still typechecks. The runtime, and your head, will not thank you. If two modules need each other, the shared piece usually wants to be a third file that both import and that imports neither.

`rootDir` and `outDir` from day 5 are what make this layout emit `dist/task.js` from `src/task.ts` instead of `dist/src/task.js`. If the output shape surprises you, look at `rootDir` before you look at the imports.

```ts
// @file src/task.ts
export interface Task {
  title: string;
  done: boolean;
}

// @file src/count.ts
import type { Task } from "./task.js";

export function openCount(tasks: readonly Task[]): number {
  return tasks.filter((task) => !task.done).length;
}
```

The import is `./task.js` because both files are in the same folder. A file in `src/reports/weekly.ts` would import `../task.js`. The dots are ordinary relative paths. Do not start a project with path aliases. Relative paths are readable for a course-sized program. TypeScript 7 also dropped `baseUrl`. If a tutorial tells you to set `baseUrl` and `paths` on day one, it is an old tutorial.

> **From Java.** Packages are folders. You already know the instinct. The difference is the import string, which is a file path, not a dotted package name.

> **From Python.** Packages and modules map cleanly until the `.js` extension. There is no `__init__.py`. A folder is not importable by itself unless you point at a file inside it.

## Exercise

Describe, in comments at the top of a single compiling file, where `average` should live if `quiz.ts` and `essay.ts` both need it. Then put `average` in that design by writing the three files. No cycles.

<details>
<summary>Hint</summary>

`src/average.ts` exports the function. The other two files import `../average.js` if they are in subfolders, or `./average.js` if they are beside it. Keep them beside it.

</details>

<details>
<summary>Answer</summary>

```ts
// @file average.ts
export function average(values: readonly number[]): number {
  if (values.length === 0) return 0;
  let total = 0;
  for (const value of values) total += value;
  return total / values.length;
}

// @file quiz.ts
import { average } from "./average.js";

export function quizScore(points: readonly number[]): number {
  return average(points);
}

// @file essay.ts
import { average } from "./average.js";

export function essayScore(drafts: readonly number[]): number {
  return average(drafts);
}
```

The comment the exercise asked for is the file layout itself: `average` lives in its own file because both callers need it and neither should own it. A `types.ts` or an `index.ts` barrel would not have helped.

</details>

## Sources

- [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html) is the reference for relative import paths.
- [TSConfig `rootDir`](https://www.typescriptlang.org/tsconfig/#rootDir) explains why the output folder matches `src/` only when you say so.
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) records the removal of `baseUrl`. Relative imports are the supported simple path.
