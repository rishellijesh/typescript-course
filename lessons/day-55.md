---
day: 55
week: 8
title: JavaScript libraries and @types
summary: Some packages ship their types. Some borrow types from DefinitelyTyped. TypeScript 7 will not load those globals unless you ask.
minutes: 25
---

When you import a library, the checker needs a type for the import. Three things can happen.

The package includes its own types, usually a `"types"` field in its `package.json` pointing at `.d.ts` files. You install the package and import it. Nothing else to do. This is the common case for current libraries.

The package is JavaScript with no types. The community repository DefinitelyTyped may have a matching `@types/name` package. You install it as a dev dependency. The name after `@types/` matches the library's import name.

```bash
npm install some-old-library
npm install --save-dev @types/some-old-library
```

There is no `some-old-library` in this course's repository. The commands are the shape, not a step you must run today.

The third case is a global library that adds names without an import: `process` from Node, `describe` from a test runner. In TypeScript 5 and earlier, installing `@types/node` made `process` visible everywhere, because the compiler loaded every package under `node_modules/@types` automatically. TypeScript 6 and 7 changed the default of `types` to an empty list. Globals are included only when you name them.

```json
{
  "compilerOptions": {
    "types": ["node"]
  }
}
```

And you install `@types/node`. If you forget the `types` entry, the error often says it cannot find `process` and tells you to add `"node"` to `types`. That sentence is accurate. Follow it. Do not set `"types": ["*"]` to get the old "load everything" behavior unless you understand that it will slow the check and pull in globals you did not import.

A normal `import` of a package that ships types does not need a `types` entry. The `types` field in tsconfig is about global declarations, not about whether imports work. Those are easy to confuse because they share a word. `compilerOptions.types` is the global list. A package's own `"types"` field is the entry point for its imported types.

If a library has no types and no `@types` package, write a small local declaration (`declare module "name"`) for the functions you actually call, and treat it as temporary. An `any` import is the habit from day 12. Do not.

> **From Java.** This is a jar plus a source jar, except the types may be in a second artifact maintained by someone else (`@types`). When the two drift, you see the drift as a type error or as a lie. Pin versions.

> **From Python.** Types in the package are like a library that ships hints. `@types` is like `typeshed`, installed per package rather than bundled with the checker.

## Exercise

In a sentence each, say which mechanism you would use for these three dependencies. Do not install them.

1. A current library whose package.json has `"types": "./dist/index.d.ts"`.
2. An old JavaScript library `left-pad` style package with a DefinitelyTyped package and no globals.
3. Node's `process.env`, which comes from `@types/node` and is global.

<details>
<summary>Hint</summary>

Imports and globals are different. Only the global needs `compilerOptions.types`. The old library needs a second package. The current library needs nothing beyond the install.

</details>

<details>
<summary>Answer</summary>

```ts
const answers = [
  "Install the library and import it. Its own types travel with the package.",
  "Install the library and install @types under the same name as a dev dependency. Import the functions you use.",
  "Install @types/node and set compilerOptions.types to include node. Otherwise TypeScript 7 will not load the global process.",
] as const;

console.log(answers.length);
```

The third answer is the one old tutorials get wrong. They say "install `@types/node`" and stop. On TypeScript 7 that is no longer enough for globals.

</details>

## Sources

- [Type Declarations](https://www.typescriptlang.org/docs/handbook/2/type-declarations.html) explains `@types` and bundled types.
- [TSConfig `types`](https://www.typescriptlang.org/tsconfig/#types) is the field whose default changed.
- [Announcing TypeScript 6.0](https://devblogs.microsoft.com/typescript/announcing-typescript-6-0/) and [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) describe the empty default for `types` and the error text that points you back at it.
