---
day: 83
week: 12
title: Lint, format, and a script you can run
summary: The checker is not a formatter. Add a format script and a lint later, without blocking the course on either.
minutes: 25
---

`tsc` checks types. It does not care about indentation, quotes, or an unused local, unless you turn on unused-local flags. A formatter makes the file look the same no matter who wrote it. A linter catches a second list of mistakes: unused names, floating promises, `any` you swore you would not write.

You do not have to install them today to finish the course. You should know the split so you do not ask `tsc` to be a linter, and so a red squiggle from a linter is not confused with a type error.

A reasonable later setup, when you want it:

```bash
npm install --save-dev prettier
```

`prettier` rewrites formatting. It does not typecheck. A `package.json` script `"format": "prettier --write src"` is the button. Commit the result. Do not argue about commas in review.

ESLint with `typescript-eslint` can ban `any`, flag floating promises, and warn on unused variables. It reads types if you point it at the project, and that configuration is fussier than Prettier. When you set it up, start with the recommended TypeScript config from the tool's current docs, not from a 2021 blog post. Turn on one extra rule at a time. `no-explicit-any` is the one this course would turn on first.

Unused locals are a `tsc` flag, `noUnusedLocals`, not a mystery. It is noisy in scratch files and useful in a project. Turn it on when the scratch folder becomes a project. Do not turn it on to win an argument in a one-file example.

The script you should have already, from day 5:

```json
{
  "scripts": {
    "check": "tsc --noEmit",
    "build": "tsc"
  }
}
```

`npm run check` is the command you run before you commit. A formatter script can sit beside it. CI, if you add it, runs `npm run check`. The GitHub Actions workflow in this repository runs the course's own checks. Your scratch project deserves the same idea at a smaller scale: one command that fails if the types fail.

> **From Java.** Checkstyle and the compiler are different tools. You already live with that. `tsc` is `javac`. Prettier is the formatter. ESLint is Checkstyle, more or less, with some bugs mixed in.

> **From Python.** Ruff or Black format. mypy or pyright check. pytest tests. Three tools. TypeScript's culture sometimes pretends `tsc` is all three. It is the middle one.

## Exercise

Add the `check` and `build` scripts to a mental `package.json` and answer: which tool should catch an unused import, which should rewrite indentation, and which should catch a `number` passed to a `string` parameter? Write the answer as three strings in a const and log the length.

<details>
<summary>Hint</summary>

Unused imports can be the linter or `noUnusedLocals`. Indentation is the formatter. The number/string mismatch is `tsc`. Name them that way.

</details>

<details>
<summary>Answer</summary>

```ts
const jobs = [
  "noUnusedLocals or a linter catches an unused import",
  "a formatter rewrites indentation",
  "tsc catches a number passed where a string is required",
] as const;

console.log(jobs.length);
```

If a tool ever reports all three, you still want to know which layer failed. A type error is not fixed by formatting the file. A ragged indent is not fixed by a cast.

</details>

## Sources

- [TSConfig `noUnusedLocals`](https://www.typescriptlang.org/tsconfig/#noUnusedLocals) is the compiler flag people expect from a linter.
- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) describes the compiler's job. Formatting is outside it.
- [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) discusses tooling around the compiler. Current package names move. The split between check, format, and lint does not.
