---
day: 63
week: 9
title: A Result type
summary: Practice day. Success and failure as a generic discriminated union, not as a thrown exception or any.
minutes: 30
---

Some functions fail in a way the caller must handle: parsing, lookups, division by zero. Throwing is a reasonable choice when the failure is a bug. Returning a result is a reasonable choice when failure is part of the API. Today you build the return.

```ts
type Ok<T> = { ok: true; value: T };
type Err<E> = { ok: false; error: E };
type Result<T, E> = Ok<T> | Err<E>;
```

`ok` is the discriminant. `T` is the success payload. `E` is the error payload, often `string` until you have a richer error. A function `divide(left: number, right: number): Result<number, string>` returns `{ ok: true, value: left / right }` or `{ ok: false, error: "division by zero" }`. It does not throw.

A helper `mapResult` can change the success type and leave the error alone:

```ts
type Ok<T> = { ok: true; value: T };
type Err<E> = { ok: false; error: E };
type Result<T, E> = Ok<T> | Err<E>;

function mapResult<T, R, E>(result: Result<T, E>, toResult: (value: T) => R): Result<R, E> {
  if (!result.ok) return result;
  return { ok: true, value: toResult(result.value) };
}
```

When `result.ok` is false, `result` is `Err<E>`, which is assignable to `Result<R, E>` because the error arm does not contain `T`. That assignment is the reason to model failure as a separate arm rather than as `T | undefined`. `undefined` cannot carry an error message, and it collides with a successful value that is legitimately missing.

## Exercise

Write the types, `divide`, and `mapResult`. Divide `4` by `2` and map the value to a string with `String`. Divide `4` by `0` and log the error. Use a narrow on `ok` at each log so you do not read `value` on a failure.

<details>
<summary>Hint</summary>

`if (result.ok) console.log(result.value)` else `console.log(result.error)`. Mapping the success of the zero division is unnecessary. Map the successful division.

</details>

<details>
<summary>Answer</summary>

```ts
type Ok<T> = { ok: true; value: T };
type Err<E> = { ok: false; error: E };
type Result<T, E> = Ok<T> | Err<E>;

function divide(left: number, right: number): Result<number, string> {
  if (right === 0) return { ok: false, error: "division by zero" };
  return { ok: true, value: left / right };
}

function mapResult<T, R, E>(
  result: Result<T, E>,
  toResult: (value: T) => R,
): Result<R, E> {
  if (!result.ok) return result;
  return { ok: true, value: toResult(result.value) };
}

const good = mapResult(divide(4, 2), (value) => String(value));
const bad = divide(4, 0);

if (good.ok) console.log(good.value);
if (!bad.ok) console.log(bad.error);
```

`good.value` in the true branch is `string` because `mapResult` changed `T`. `bad.error` is `string`. Neither arm uses `any`, and neither function throws. Callers cannot forget the failure without ignoring a type error, as long as they actually read the field they need. A caller who only looks at `result.ok` and discards the rest is a human problem. The type made the two fields available in the right branches.

</details>

## Sources

- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) for `Result<T, E>`.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) for the `ok` discriminant.
- [Discriminated unions](https://basarat.gitbook.io/typescript/type-system/discriminated-unions) in TypeScript Deep Dive is the pattern. Rust's `Result` is the outside inspiration. The TypeScript spelling in this lesson is a discriminated union, not a class hierarchy.
