---
day: 89
week: 13
title: Working habits
summary: A short list of defaults that keep a small TypeScript project honest after the course is over.
minutes: 25
---

The language is large. The habits that matter on a school project are few.

- Annotate function boundaries. Let inference handle local variables whose values are obvious.
- Do not write `any`. At a boundary you do not trust, use `unknown` and a predicate. `JSON.parse` and `response.json()` are those boundaries.
- Model "one of these shapes" as a discriminated union, not as optional fields that might be set together.
- Prefer a new value to a hidden mutation when the data is a task list or a deck. Use a class when you are protecting an invariant, and hide the field with `#`.
- Keep `strict` on. Turn on `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `verbatimModuleSyntax` once the project is real, as on day 78.
- Do not silence an error with `as` or `!` unless you can say why the checker is wrong and the runtime is right.
- Name a type when it is a noun in the program. Derive views with `Pick`, `Omit`, and `Partial`. Stop before conditional types when a function would do.
- One module per concept once a file is hard to scroll. Named exports. `import type` for types.
- Run `tsc --noEmit` before you commit. Formatting is a separate tool.

```ts
type Task = { id: string; title: string; done: boolean };

function openTitles(tasks: readonly Task[]): string[] {
  return tasks.filter((task) => !task.done).map((task) => task.title);
}

console.log(openTitles([{ id: "t-1", title: "review", done: false }]));
```

That function follows the list. It is not impressive. It is the shape of most of the code you should write: a named type, a readonly input, a new array out, no assertion, no `any`.

When a habit fights a library, follow the library at the boundary and return to these habits inside your own functions. Write the awkward `unknown` check once, in one function, and export a typed result.

> **From Java.** The habits are the ones you already wanted from a type system, minus the assumption that a class is the first tool. Unions and functions will do more of the work than they did in Java.

> **From Python.** The habits are what you wanted from hints, with the checker in the loop on every build. The discipline is to not disable it when it is annoying. It is annoying when it is telling you the shape is wrong.

## Exercise

Rewrite this function so it does not use `any`. The input is `unknown`. Return the title when the value is an object with a string `title`, and `undefined` otherwise.

```ts
function titleOf(value: any): string {
  return value.title;
}
```

<details>
<summary>Hint</summary>

A predicate or an inline `typeof` sequence. Return `string | undefined`. Do not assert.

</details>

<details>
<summary>Answer</summary>

```ts
function titleOf(value: unknown): string | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  if (!("title" in value)) return undefined;
  const title = value.title;
  if (typeof title !== "string") return undefined;
  return title;
}

console.log(titleOf({ title: "lab" }));
console.log(titleOf({ title: 1 }));
```

The original function claimed every `any` had a string `title`. The rewrite claims much less, and it is true. That trade is the habit. Callers who were relying on the lie will now handle `undefined`. They should have been handling it anyway.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) on `any` and `unknown`.
- [Effective TypeScript](https://effectivetypescript.com/) is a catalog of these habits at book length. It is the best next read if you want judgment rather than more syntax.
- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) remains the reference when a habit needs a precise rule.
