---
day: 27
week: 4
title: void, never, and functions that throw
summary: What a function's return type says about control flow, including the functions that never come back.
minutes: 25
---

Day 14 named `void` and `never`. Today they are return types.

Use `void` when the caller should ignore the result. Logging, recording, mutating an object the caller already holds: `void`.

```ts
function record(score: number, into: number[]): void {
  into.push(score);
}

const scores: number[] = [];
record(80, scores);
console.log(scores[0]);
```

The function is honest about the mutation: it takes the array it will change. It does not pretend to return a new array. If you wanted the non-mutating version, you would return `number[]` and leave the input alone. Either design is fine. The return type should match the one you picked.

`never` means the function does not return. Throwing is the usual reason.

```ts
function fail(message: string): never {
  throw new Error(message);
}

function requireScore(score: number): number {
  if (Number.isNaN(score)) fail("score is NaN");
  return score;
}

console.log(requireScore(10));
```

After `fail(...)`, the checker knows the next line is unreachable. `requireScore` does not need a `return` on that path. The `never` return is what tells it. If you annotate `fail` as `void`, the checker thinks execution continues, and a missing `return` later can become an error, or worse, a path can look live when it is not.

Do not use `never` for "this should not happen if the world is kind." Use it for "this function always throws or loops forever." A function that throws only sometimes returns whatever the other paths return.

Callbacks from `forEach` are typed with a `void` return. You may return a value anyway. The caller ignores it. That special case is confusing, and it is one more reason to prefer `for...of` or `map` when you care about the result. `map` uses the return value. `forEach` throws it away.

> **From Java.** `void` is familiar. A method that always throws is still `void` in Java, and the compiler does not always see that the following lines are dead. `never` is the missing annotation.

> **From Python.** `NoReturn` is `never`. `None` as a return hint is the cousin of `void`, with the difference that Python really returns `None` and callers sometimes use it. TypeScript's `void` asks them not to.

## Exercise

Write `assertPositive` that takes a `number` and returns `void`. If the number is less than or equal to zero, it calls a `fail` function typed as `never`. After `assertPositive(score)`, a later line should be able to use `score` with no extra check. Include `fail` in the file.

<details>
<summary>Hint</summary>

`assertPositive` does not need to return the number. It returns `void` when the number is positive and does not return when it is not. The parameter type stays `number`. This is not a type predicate. Those are day 34. The exercise is only the control flow.

</details>

<details>
<summary>Answer</summary>

```ts
function fail(message: string): never {
  throw new Error(message);
}

function assertPositive(score: number): void {
  if (score <= 0) fail("score must be positive");
}

const score = 12;
assertPositive(score);
console.log(score.toFixed(0));
```

`toFixed` is a number method, and `score` was always a number. The `never` did not narrow the type. It made the negative path disappear. Narrowing a union is day 34's `asserts` and day 32's `typeof`. Different tools.

</details>

## Sources

- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) covers `void` as a return type.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) defines `never`.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) uses `never` as the type of impossible values. Day 35 puts it to work on unions.
