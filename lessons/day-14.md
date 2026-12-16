---
day: 14
week: 2
title: null, undefined, void, and never
summary: Four types that are easy to conflate, and the one JavaScript value each of them is attached to.
minutes: 30
---

`undefined` is a JavaScript value. A missing property, a missing argument, and an uninitialized `let` all produce it. `null` is a different JavaScript value. People use it to mean "present, and empty." The checker, with `strict`, treats them as types of their own. `string` does not include them.

```ts
const missing: undefined = undefined;
const empty: null = null;
const title: string | null = null;
```

`string | null` is a union. You are allowed to hold either a string or `null`, and you must check before you use a string method. Week 5 is the full treatment. Today, notice the annotation. If a function might fail to find a student, `Student | undefined` is an honest return type. `any` is not.

`void` is a type for functions that return nothing useful. JavaScript functions return `undefined` when they have no `return` value. TypeScript uses `void` for that case so you are not tempted to use the result.

```ts
function record(score: number): void {
  console.log(score);
}
```

A `void` return is not a promise that the function returns the value `undefined` and that callers may use it. It means the return value should be ignored. Do not annotate a variable as `void`.

`never` is the type of a value that does not exist. A function that always throws does not return, so its return type is `never`. A branch the checker can prove is impossible is also `never`. Week 5 uses `never` for exhaustiveness. Today, recognize it as "this does not happen."

```ts
function fail(message: string): never {
  throw new Error(message);
}
```

You cannot call a function that returns `never` and then use a result. There is no result. Execution has left the function.

The four words, in one place:

| Type | Meaning in this course |
| --- | --- |
| `undefined` | A value, usually "not provided" |
| `null` | A value, usually "empty on purpose" |
| `void` | A function's way of saying "do not use my return" |
| `never` | A situation that does not produce a value |

> **From Java.** `null` is familiar. `undefined` is the extra. `void` is familiar as a method return. `never` is closest to a method that always throws, which Java cannot spell in the return type.

> **From Python.** `None` is doing the job of both `null` and `undefined`. When you type a TypeScript API, pick one absence value and stick to it. This course uses `undefined` for "not found" and reserves `null` for values that came from JSON or from an API that really uses `null`.

## Exercise

Write `findTitle` that takes `string[]` and a `string` query. Return the title when it is in the array, and `undefined` when it is not. The return type should say that. Then call it and use the result only after a check.

<details>
<summary>Hint</summary>

`Array.prototype.find` returns `T | undefined` already. A `for` loop with a `return` and a final `return undefined` is just as clear. The call site needs an `if (found !== undefined)` before you treat the result as a string.

</details>

<details>
<summary>Answer</summary>

```ts
function findTitle(titles: string[], query: string): string | undefined {
  for (const title of titles) {
    if (title === query) {
      return title;
    }
  }
  return undefined;
}

const found = findTitle(["notes", "draft"], "notes");
if (found !== undefined) {
  console.log(found.toUpperCase());
}
```

`found.toUpperCase()` outside the `if` is a type error. The union is the point of the exercise. `null` would also work as the absence value. Mixing `null` and `undefined` in the same function is how call sites get messy. Pick `undefined` here.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) documents `null`, `undefined`, and `void` together.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) shows what you have to do before using a `string | undefined`.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) discusses `never` as the bottom type. We will use it for real on day 35.
