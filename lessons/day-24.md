---
day: 24
week: 4
title: Function types and callbacks
summary: A function is a value. You can name its type, pass it, and return it.
minutes: 30
---

Functions are values. A type for a function looks like the signature, written as an arrow: `(score: number) => boolean`.

```ts
type ScoreTest = (score: number) => boolean;

const passed: ScoreTest = (score) => score >= 60;

function countWhere(scores: readonly number[], test: ScoreTest): number {
  let count = 0;
  for (const score of scores) {
    if (test(score)) count += 1;
  }
  return count;
}

console.log(countWhere([50, 60, 90], passed));
```

`passed` is inferred at the parameter `score` because `ScoreTest` already says it is a number. This is contextual typing. The place the function is going supplies the types of its parameters. You can still annotate them. You do not have to.

`countWhere` is the pattern of half of JavaScript's array methods. `filter`, `map`, and `forEach` take callbacks. Their type parameters (week 9) are why `scores.filter((score) => score >= 60)` understands `score`. You are allowed to use those methods before week 9. You are now able to write one yourself.

A function type can be returned.

```ts
type ScoreTest = (score: number) => boolean;

function cutoff(limit: number): ScoreTest {
  return (score) => score >= limit;
}

const atLeast80 = cutoff(80);
console.log(atLeast80(79));
```

`cutoff` closes over `limit`. That is a JavaScript closure. The type of the returned function does not mention `limit`. Callers see `(score: number) => boolean`. The captured number is real at runtime and invisible in the type. That is fine. It is the same split as day 22: the type is the surface.

Do not type a callback as `Function`. That is an old, wide type. It accepts functions of any shape and returns `any` from calls. Write the arrow type.

> **From Java.** This is a functional interface, with the syntax inlined. You do not need a named interface to pass a lambda. `ScoreTest` is the named version, for when the shape is reused.

> **From Python.** `Callable[[int], bool]` is the cousin of `(score: number) => boolean`. A nested function that uses `limit` is the same closure.

## Exercise

Write `choose` that takes `readonly string[]` and a callback `(value: string) => boolean`, and returns the first element for which the callback returns true, or `undefined`. Use it to find the first title that contains `"note"`. `String.prototype.includes` is the method.

<details>
<summary>Hint</summary>

A `for...of` loop and a `return` inside it is enough. The function's return type is `string | undefined`.

</details>

<details>
<summary>Answer</summary>

```ts
function choose(
  values: readonly string[],
  test: (value: string) => boolean,
): string | undefined {
  for (const value of values) {
    if (test(value)) return value;
  }
  return undefined;
}

const found = choose(["draft", "notes", "final"], (value) => value.includes("note"));
console.log(found);
```

`values.find((value) => value.includes("note"))` is the same behavior, already on the array. Writing `choose` is how you see the type that `find` has. Use `find` in later lessons. You have earned it.

</details>

## Sources

- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) covers function types and callbacks.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) also shows call signatures, which are function types living inside an object type. You can read that section as a preview. You do not need it today.
- [Learning TypeScript](https://www.learningtypescript.com/) treats callbacks as ordinary typed values. The `Function` warning in this lesson is the same warning the handbook gives.
