---
day: 78
week: 12
title: The tsconfig you will keep
summary: Read the file tsc --init writes, keep the flags that match the project, and delete the ones that do not.
minutes: 30
---

Day 5 used a small config so the early examples stayed readable. This is the rest of `tsc --init` on TypeScript 7, in the order you should think about it.

```json
{
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist",
    "module": "nodenext",
    "target": "es2025",
    "lib": ["es2025"],
    "types": [],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmitOnError": true,
    "skipLibCheck": true,
    "sourceMap": true
  },
  "include": ["src"]
}
```

`rootDir` and `outDir` are the layout from day 53. Set `rootDir` to the folder that contains your source. TypeScript 7's default is the folder of the config, which nests output under `dist/src` if you are not careful.

`module: "nodenext"` matches Node. A bundler project (Vite, and similar) often wants `"module": "preserve"` or `"esnext"` and `"moduleResolution": "bundler"`, and then you follow that tool's docs for the extension rule. Do not mix `nodenext` with a bundler tutorial.

`target` defaults to `es2025` in TypeScript 7.0. `esnext` in `tsc --init` means "current JavaScript, moving forward." For a program you ship, a named target is easier to reason about. `lib` should match the runtime. Node does not provide the DOM. A config that typechecks `document` in a Node program is lying. Leave `lib` unset to get the default, which includes the DOM, only if you are actually in a browser. The JSON above sets `lib` to `es2025` for a Node program. A browser program adds `"dom"`.

`types: []` means "do not load global `@types` packages unless I name them." Add `"node"` only if you installed `@types/node` and you want those globals. Imports still work when `types` is empty.

`strict` is on by default. Keep it written down.

`noUncheckedIndexedAccess` makes `array[0]` and `record[key]` include `undefined`. Turn it on in this project now. Fix the indexes by checking them, or use `.at`, which already included `undefined`.

`exactOptionalPropertyTypes` makes `email?: string` reject an explicit `undefined`. Omit the property instead. Turn it on.

`verbatimModuleSyntax` requires `import type` for type-only imports. Day 52 already started that habit. Turn it on.

`sourceMap` helps a debugger step through TypeScript. It does not affect types. `declaration` and `declarationMap`, which `tsc --init` also sets, are for published libraries. Omit them in an application.

`jsx` in the generated file is for React. Delete it if you are not writing JSX. Leaving it on in a non-React project is harmless and confusing.

> **From Java.** This file is the compiler flags you would have put in a build tool, made explicit because TypeScript's defaults changed between major versions and old blog posts will not save you.

> **From Python.** It is `pyproject.toml` plus the type checker's config, in one JSON file the compiler actually reads.

## Exercise

Take the day 5 scratch project and add `noUncheckedIndexedAccess` and `verbatimModuleSyntax`. Fix one index access that now includes `undefined`, by checking it. Fix one type import if the flag complains. If you have no type import yet, add a one-line `import type` of an interface from another file so the flag has something to enforce.

<details>
<summary>Hint</summary>

`const first = values[0]; if (first !== undefined) use(first);` is the index fix. `import type { Task } from "./task.js"` is the import fix. Do not use a non-null assertion to silence the index. That is day 82, and it is the wrong fix here.

</details>

<details>
<summary>Answer</summary>

```ts
// @file task.ts
export interface Task {
  title: string;
}

// @file main.ts
import type { Task } from "./task.js";

function firstTitle(tasks: readonly Task[]): string {
  const first = tasks[0];
  if (first === undefined) return "(none)";
  return first.title;
}

console.log(firstTitle([{ title: "lab" }]));
console.log(firstTitle([]));
```

This file typechecks with or without `noUncheckedIndexedAccess`, because the check is written out. That is the habit the flag is trying to create. The `import type` typechecks with or without `verbatimModuleSyntax`. Writing both now means turning the flags on does not become a cleanup project.

</details>

## Sources

- [TSConfig](https://www.typescriptlang.org/tsconfig/) is the reference for every key in the file.
- [Announcing TypeScript 6.0](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/) and [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) explain the new defaults for `strict`, `target`, `types`, and `rootDir`.
- [`verbatimModuleSyntax`](https://www.typescriptlang.org/tsconfig/#verbatimModuleSyntax), [`noUncheckedIndexedAccess`](https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess), and [`exactOptionalPropertyTypes`](https://www.typescriptlang.org/tsconfig/#exactOptionalPropertyTypes) are the three flags this course postponed until today.
