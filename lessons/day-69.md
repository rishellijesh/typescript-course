---
day: 69
week: 10
title: Awaited and Promise
summary: The type of an async function is a Promise of its return, and Awaited unwraps that promise type.
minutes: 25
---

A promise is a JavaScript object that will settle with a value or reject. Its type is `Promise<T>`. An `async` function always returns a promise. If the body returns a `number`, the function's return type is `Promise<number>`.

```ts
async function loadScore(): Promise<number> {
  return 80;
}

const pending = loadScore();
```

`pending` is a `Promise<number>`, not a `number`. You cannot add it to another score until you await it. `await` is JavaScript. It pauses an `async` function until the promise settles. The type of `await loadScore()` is `number`.

```ts
async function loadScore(): Promise<number> {
  return 80;
}

async function report(): Promise<string> {
  const score = await loadScore();
  return `score ${score}`;
}
```

`Awaited<T>` is the utility that does the unwrapping in type position, including nested promises. `Awaited<Promise<number>>` is `number`. `Awaited<Promise<Promise<string>>>` is `string`. You need it when a generic receives a value that might already be a promise or a plain value, which is how library functions like a loose `Promise.resolve` wrapper are typed. In application code, prefer `await` in an `async` function so the unwrap is a real operation, not only a type.

Do not write `Promise<any>`. The thing inside the promise is the type you care about. `Promise<unknown>` is the honest type of a promise you have not inspected, and you narrow after `await`.

Rejection is not in the type. A promise of `number` may reject at runtime. The type does not say what it throws. `try/catch` around `await` is the runtime tool. Day 81 types the caught value. Today, know that `Promise<number>` means "a number if it fulfills."

> **From Java.** `CompletableFuture<Integer>` is the cousin of `Promise<number>`. Checked exceptions do not apply. Rejection is closer to an unchecked failure you must remember to handle.

> **From Python.** `Awaitable[int]` and an `async def` that returns `int` are the same split between the function's declared result and the object the caller actually gets. `await` is the same keyword.

## Exercise

Write `async function passed(): Promise<boolean>` that awaits `loadScore` from a local copy of that function and returns whether the score is at least `60`. Define `type Passed = Awaited<ReturnType<typeof passed>>` and log it... you cannot log a type. Log a value by calling `passed` from another async function `main` and awaiting it. Call `main()`.

<details>
<summary>Hint</summary>

Both functions are `async`. `Passed` should be `boolean`, not `Promise<boolean>`. You do not have to use `Passed` in a value position. A const annotation `const value: Passed = await passed()` uses it.

</details>

<details>
<summary>Answer</summary>

```ts
async function loadScore(): Promise<number> {
  return 80;
}

async function passed(): Promise<boolean> {
  const score = await loadScore();
  return score >= 60;
}

type Passed = Awaited<ReturnType<typeof passed>>;

async function main(): Promise<void> {
  const value: Passed = await passed();
  console.log(value);
}

void main();
```

`void main()` runs the promise and marks the floating promise as intentionally not awaited at the top level. The type `Passed` is `boolean` because `Awaited` strips the promise that `async` added. `ReturnType<typeof passed>` alone would be `Promise<boolean>`. Both queries are useful. They answer different questions.

</details>

## Sources

- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) defines `Awaited`.
- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) covers `async` functions at the type level.
- The handbook's [Promise](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) material is short on purpose. Week 12's async lesson is the longer runtime version. Today is the type.
