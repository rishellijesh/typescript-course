---
day: 5
week: 1
title: A tsconfig you can read
summary: The smallest project file, what each field is for, and why tsc --init is more than you want this week.
minutes: 30
---

A `tsconfig.json` file marks a folder as a TypeScript project. It lists which files are included and which compiler flags to use. Put this in the scratch project, next to `package.json`, and move yesterday's file to `src/hello.ts` if it is not already there.

```json
{
  "compilerOptions": {
    "target": "es2025",
    "module": "nodenext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "noEmitOnError": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

Then:

```bash
npx tsc
node dist/hello.js
```

`include` is the set of source files. `rootDir` is the folder that should correspond to the top of the output. `outDir` is where `.js` files go. With both set, `src/hello.ts` becomes `dist/hello.js` rather than a `.js` file sitting beside the source.

`target` is the JavaScript generation you are willing to emit. TypeScript 7's default is `es2025`, which matches current Node and evergreen browsers. You are not compiling down to ES5. That target is gone.

`module` is how modules are emitted and resolved. `nodenext` means "do what modern Node does." The visible consequence, in week 8, is that import paths include the `.js` extension the runtime will load. We set it now so the project does not change shape later.

`strict` turns on the family of checks this course relies on: no implicit `any`, `null` is not assignable to `string`, uninitialized class fields are errors, and a `catch` variable is `unknown`. TypeScript 7 already defaults `strict` to true. Writing it in the file documents the choice so a reader does not have to remember the default.

`noEmitOnError` keeps a bad build from refreshing `dist`. `skipLibCheck` tells the compiler not to re-check every declaration file in `node_modules`. It does not weaken the checks on your code.

`npx tsc --noEmit` checks without writing. That is the command to bind to a habit, or to a `package.json` script named `"check"`.

Now run `npx tsc --init` in a different folder and read the result. TypeScript 7's recommended file also sets `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, declaration emit, source maps, and `jsx` for React. Those are good settings. They are early. Indexed access that includes `undefined`, and optional properties that refuse an explicit `undefined`, will swamp the next few weeks of examples. We will turn them on in week 12, when the examples are about those rules. If you already ran `--init` in the scratch project, replace the file with the smaller one above. Delete the `"jsx"` line if you keep any of the generated file. You are not writing React yet.

> **From Java.** This file is closer to a build file than to source. It is the `pom` or the `javac` flags, not a class.

> **From Python.** It is closer to `pyproject.toml` plus mypy's config than to anything the interpreter requires.

## Exercise

Add `"check": "tsc --noEmit"` under `scripts` in `package.json`. Run `npm run check` with a type error in `src/hello.ts`, confirm that `dist` does not change, then fix the error and compile again.

<details>
<summary>Hint</summary>

`noEmitOnError` is what keeps `dist` stable. `npm run check` does not emit even when the file is clean, because of `--noEmit`. Use `npx tsc` when you want output.

</details>

<details>
<summary>Answer</summary>

```json
{
  "scripts": {
    "check": "tsc --noEmit"
  }
}
```

A call such as `greet(1)` makes `npm run check` exit with a type error, and the previous `dist/hello.js` stays as it was. After you restore a string argument, `npx tsc` rewrites `dist/hello.js`. `npm run check` on the fixed file prints nothing and exits successfully.

</details>

## Sources

- [What is a tsconfig.json](https://www.typescriptlang.org/tsconfig/) is the official reference for every field in the file you just wrote.
- [Announcing TypeScript 6.0](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/) and [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) describe the new defaults: `strict` on, `target` at a current ECMAScript version, and `tsc --init` recommending a stricter project than those defaults.
- Boris Cherny's [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) treats project setup as part of learning the language, not as an appendix. Week 12 of this course comes back to the flags his early chapters would now have to update.
