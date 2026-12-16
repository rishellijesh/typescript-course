---
day: 3
week: 1
title: Install the compiler
summary: Node, npm, and the TypeScript 7 compiler, installed as a project tool rather than a global mystery.
minutes: 25
---

TypeScript's compiler is distributed as a package. The usual way to install packages is npm, which comes with Node.js. Install a current Node.js LTS from [nodejs.org](https://nodejs.org/) if `node` is not already on your PATH. Then check:

```bash
node --version
npm --version
```

Make a folder for experiments, not for this course site. Inside it:

```bash
mkdir ts-scratch
cd ts-scratch
npm init -y
npm install --save-dev typescript
npx tsc --version
```

`npm init -y` writes a `package.json`, which is the manifest of the project. `--save-dev` records TypeScript as a development dependency: you need it to build, and you do not ship the compiler to a browser. `npx tsc` runs the compiler that belongs to this project, the one in `node_modules`, rather than whatever happens to be installed globally on the machine.

As of this course, that compiler is TypeScript 7. TypeScript 7 is a new implementation of the compiler. It is much faster, and it checks the language that TypeScript 6 stabilized. You are not learning a different type system from the one the current handbook describes. You are learning it with the compiler you just installed.

Two facts from that generation of the compiler will save you from old blog posts:

- `strict` is on by default. Tutorials that say "turn on strict" are describing TypeScript 5 and earlier, where it was off.
- `tsc --init` writes a recommended `tsconfig.json` that is stricter than the defaults, and it includes a JSX setting aimed at React. We will write a smaller config by hand on day 5, and we will read the full `tsc --init` output in week 12.

Do not install TypeScript globally with `npm install -g` for this course. A global compiler drifts away from the version the project asked for. `npx tsc` is the habit.

If `npx tsc --version` prints a 7.x version, you are ready for tomorrow, which is one file and the JavaScript that comes out of it.

## Exercise

In a scratch folder, install TypeScript as a dev dependency and answer three questions from the files npm wrote.

1. Which file records the dependency, and under which key?
2. Where did the `tsc` program actually get unpacked?
3. What changes if a teammate clones your folder without `node_modules` and runs `npm install`?

<details>
<summary>Hint</summary>

Look at `package.json` and at `node_modules/typescript`. There is also a lockfile. You do not need to read it line by line.

</details>

<details>
<summary>Answer</summary>

`package.json` lists `typescript` under `devDependencies`. The compiler lives in `node_modules/typescript`, and `npx` finds `node_modules/.bin/tsc`. A teammate who clones the project and runs `npm install` gets the same major package because `package.json` (and the lockfile, if you commit it) names it. `node_modules` itself is not something you commit. This course's own repository follows that rule.

</details>

## Sources

- [TypeScript for the New Programmer](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html) includes the official install path.
- The [download page](https://www.typescriptlang.org/download/) shows the npm command the handbook stands behind.
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) explains the new compiler and the defaults it inherited from TypeScript 6. Read the defaults section when you get there. Day 5 and week 12 unpack the parts that affect this course.
