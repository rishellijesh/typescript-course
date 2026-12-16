---
day: 4
week: 1
title: One file in, JavaScript out
summary: Run tsc on a single program, look at the JavaScript it emits, and see that the annotations are gone.
minutes: 30
---

In the scratch project from yesterday, make `src/hello.ts`:

```ts
function greet(name: string): string {
  return `Hello, ${name}`;
}

console.log(greet("Ada"));
```

If the folder has no `tsconfig.json` yet, this compiles the file you name:

```bash
npx tsc src/hello.ts
```

Look at `src/hello.js`. It will be close to this. The exact header depends on settings. The point is the annotations:

```text
function greet(name) {
  return `Hello, ${name}`;
}
console.log(greet("Ada"));
```

`: string` is gone. The template literal stays, because that is JavaScript, not a type. You can run the output with Node:

```bash
node src/hello.js
```

You should see `Hello, Ada`.

Now break it on purpose. Change the call to `greet(42)` and run `npx tsc src/hello.ts` again. The compiler reports an error. Depending on settings it may still write `hello.js`. We do not want a failed check to update the JavaScript you might run. `--noEmitOnError` is the flag, and a `tsconfig` is the place we will set it. For a one-off check that writes nothing:

```bash
npx tsc --noEmit src/hello.ts --ignoreConfig
```

`--ignoreConfig` matters once a `tsconfig.json` exists. TypeScript 7 refuses to compile named files in a folder that has a config, unless you say you are intentionally ignoring that config. The error code is `TS5112`. After day 5, the habit is `npx tsc` or `npx tsc --noEmit` with no file arguments. The config decides which files belong to the program.

> **From Java.** `javac Hello.java` writes `Hello.class` beside the source unless you set `-d`. `tsc` writes `.js` beside the source when you point it at a file. A project config will send the output to a `dist` folder instead, the way `-d` does.

> **From Python.** There is no separate compile step in ordinary Python. The closest feeling is running mypy and then, separately, running `python`. Here the first tool also produces the file the second tool runs.

Delete the generated `.js` file when you are done looking at it. Source control should hold the `.ts` file. The JavaScript is a build product. This course's site is built the same way: the pages in `dist/` are generated, and they are not committed.

## Exercise

Write `src/score.ts` with a function `passed` that takes a `number` and returns `true` when the number is at least 60. Call it with `72` and with a string. Compile, read the error, then fix the call and run the JavaScript.

<details>
<summary>Hint</summary>

The return type can be `boolean`. The comparison operator you want is `>=`. Compile with `npx tsc` only while the folder still has no `tsconfig.json`.

</details>

<details>
<summary>Answer</summary>

```ts
function passed(score: number): boolean {
  return score >= 60;
}

console.log(passed(72));
```

`passed("72")` is an error under the checker. JavaScript would have compared the string and the number by converting the string, which is one more reason not to skip the check. After a clean compile, `node src/score.js` prints `true`.

</details>

## Sources

- [TypeScript for the New Programmer](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html) walks through a first file and the compiler.
- The handbook's note that types are removed is the same fact you just saw in `hello.js`. [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) states it up front.
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) documents the `TS5112` rule: once a `tsconfig.json` is present, passing file paths on the command line is an error unless you pass `--ignoreConfig`.
