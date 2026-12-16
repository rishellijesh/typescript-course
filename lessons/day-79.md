---
day: 79
week: 12
title: nodenext and bundler
summary: Two module resolvers you will actually see, and the old ones TypeScript 7 refuses.
minutes: 25
---

`module` and `moduleResolution` decide how import strings are interpreted and what JavaScript is emitted. TypeScript 7 will not accept the old `node` / `node10` resolver, `classic`, `amd`, `umd`, or `systemjs`. If a tutorial sets those, translate it before you trust the rest of the tutorial.

`nodenext` means: behave like current Node. Relative imports need a full extension (`.js` in the specifier, `.ts` on disk). `package.json` `"type": "module"` means ESM. Without it, a `.ts` file is treated as CommonJS and `import` syntax conflicts with that. The course snippets that import set `"type": "module"` for this reason. Your scratch project should too if you use `nodenext`.

`bundler` means: behave like Vite, esbuild, or webpack. Extensionless imports are often allowed. The bundler, not Node, loads the file. Use this when the program is built by that tool and the tool's documentation says so. Do not use `bundler` for a program you run with `node dist/main.js` unless you have checked that Node accepts the emitted specifiers. The usual safe pair for Node is `nodenext` plus `.js` specifiers. The usual safe pair for Vite is whatever Vite's current TypeScript template sets.

`preserve` is an emit mode that keeps the import syntax you wrote. It pairs with bundlers. You do not need it for the scratch project.

`paths` can alias an import prefix to a folder, relative to the config file. TypeScript 7 does not support `baseUrl`. A tutorial that sets `baseUrl` and then `paths` needs the `paths` rewritten relative to the project, or deleted. For a course-sized program, relative imports are enough. Add `paths` when a deep `../../` chain is the actual problem, not before.

`noUncheckedSideEffectImports` defaults to true. An import for side effects only, `import "./setup.js"`, must resolve. A typo in that path is an error. That is what you want.

```ts
// @file setup.ts
export const ready = true;

// @file main.ts
import { ready } from "./setup.js";

console.log(ready);
```

This is a normal value import, not a side-effect import. It is here so the lesson's code typechecks under `nodenext`. Your config choice is in `tsconfig`, not in this snippet.

> **From Java.** The module path is not a classpath. Nothing searches a tree of jars for a dotted name. The string is a file, plus whatever `package.json` exports the dependency declares.

> **From Python.** `bundler` resolution is closer to "the tool rewrites imports." `nodenext` is closer to "the interpreter opens this path." Pick the one that matches how the program actually runs.

## Exercise

Answer in comments at the top of a file, then make the file compile. Which `module` setting do you want for a Node program run from `dist/`? Which do you want for a Vite app? Write one ESM import that is valid under `nodenext`.

<details>
<summary>Hint</summary>

Node wants `nodenext` and a `.js` specifier. Vite's templates usually want the bundler resolver. The compiling import can be a local file pair.

</details>

<details>
<summary>Answer</summary>

```ts
// Node program run from dist: module nodenext, specifiers end in .js.
// Vite app: moduleResolution bundler, and the module setting from Vite's current template.
// @file ids.ts
export function makeId(n: number): string {
  return `s-${n}`;
}

// @file main.ts
import { makeId } from "./ids.js";

console.log(makeId(1));
```

The comments are the answer to the config question. The import is the answer to the specifier question. If a future Vite template names a different `module` value, follow the template. The principle is the part that lasts: the resolver should describe the tool that loads the files.

</details>

## Sources

- [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html) is the handbook's module chapter.
- [`module`](https://www.typescriptlang.org/tsconfig/#module) and [`moduleResolution`](https://www.typescriptlang.org/tsconfig/#moduleResolution) are the two reference pages.
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) lists the module settings that became hard errors, including `baseUrl` and `node10`.
