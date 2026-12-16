---
day: 54
week: 8
title: Declaration files
summary: A .d.ts file describes JavaScript that already exists. It contains types and no implementation.
minutes: 25
---

A declaration file ends in `.d.ts`. It tells the checker the types of JavaScript you do not compile: a library, a script on a page, a file written by another tool. It has no function bodies. It is erased in the sense that it was never runtime code.

```ts
// @file score.d.ts
export function passed(score: number): boolean;

// @file main.ts
import { passed } from "./score.js";

console.log(passed(80));
```

This pair typechecks. It does not run, because `score.js` is not in the snippet. In a real project the `.js` file would exist beside the declaration, or the declaration would describe a package you installed. The checker trusts the declaration. If the declaration says `passed` returns `boolean` and the JavaScript returns a string, the checker will not notice. Declaration files are a claim. Write them when you know the JavaScript. Do not write one to silence an error in your own `.ts` file. Fix the `.ts` file.

When you compile a `.ts` file with `declaration: true`, TypeScript writes a `.d.ts` next to the JavaScript. Library authors turn that on so their users get types. Application code usually does not need to emit declarations. `tsc --init` turns `declaration` on because the recommended file is also a library-shaped starting point. You can turn it off in an application.

`declare` is the keyword inside a declaration file or a script for a global that already exists.

```ts
declare function report(message: string): void;

report("ready");
```

There is no body. You are promising that `report` will exist at runtime. A global like that is easy to get wrong. Prefer a module import. `declare` is for bridging a page that already set a global, or for types the compiler cannot see.

Ambient module declarations (`declare module "some-library"`) are how people patch missing types. Week 12 mentions them as a last resort. Tomorrow's `@types` packages are the maintained version of the same idea.

> **From Java.** A `.d.ts` file is like a header or like the public signatures of a jar whose source you do not have. It is not a class file. Nothing runs.

> **From Python.** A `.pyi` stub is the direct cousin. Type checkers read it. The interpreter does not.

## Exercise

Write a declaration for a function `average` that already exists in JavaScript: it takes `readonly number[]` and returns `number`. Import it in another file and call it. You are not writing the function. The declaration is the whole implementation, as far as the checker is concerned.

<details>
<summary>Hint</summary>

The declaration file uses `export function average(...): number;` with a semicolon and no body. The importer still uses `./average.js`.

</details>

<details>
<summary>Answer</summary>

```ts
// @file average.d.ts
export function average(values: readonly number[]): number;

// @file main.ts
import { average } from "./average.js";

console.log(average([10, 20]));
```

The checker accepts the call. Node will not, until a real `average.js` exists. That gap is the lesson. A declaration is a promise you must keep in JavaScript, not a function you have written.

</details>

## Sources

- [Declaration files](https://www.typescriptlang.org/docs/handbook/2/type-declarations.html) is the handbook's introduction.
- [Introduction to declaration files](https://www.typescriptlang.org/docs/handbook/declaration-files/introduction.html) is the longer guide, including `declare`.
- [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html) explains how a `.d.ts` file sits next to the JavaScript it describes.
