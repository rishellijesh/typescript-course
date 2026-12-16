---
day: 82
week: 12
title: Assertions are a last resort
summary: as and the non-null ! override the checker. Use them only when you know something it cannot see.
minutes: 25
---

An assertion `value as Type` tells the checker to treat a value as a type. A non-null assertion `value!` tells it to drop `null` and `undefined`. Both are erased. Neither tests anything. Both can make a lie that later code trusts.

```ts
const value: unknown = "Ada";
const title = value as string;
console.log(title.toUpperCase());
```

This happens to be true, and the checker did not verify it. If `value` were `12`, `as string` would still be rejected when the types do not overlap, which is a small mercy. `as unknown as string` defeats that mercy. Do not write a double assertion to win an argument with the compiler. You are turning the error off.

```ts-error
const value = "Ada" as number;
```

The non-null assertion is the same kind of override aimed at absence:

```ts
function first(values: readonly string[]): string {
  return values[0]!;
}
```

On our config, `values[0]` is `string`, so `!` is redundant. With `noUncheckedIndexedAccess`, `values[0]` is `string | undefined`, and `!` silences it. If the array is empty, the function returns `undefined` while claiming to return `string`. The bug is worse than an explicit check because the type now hides it. Prefer `if (values[0] === undefined) throw new Error("empty")` or return `string | undefined`.

Legitimate assertions are narrow and local:

- The `isStudent` helper on day 80, after a runtime test, to read fields as `unknown`.
- A DOM method that returns `Element | null` when you have just created the element and the null is a bug if it happens. Even then, a throw on null is clearer than `!`.
- A test that builds a partial fake and asserts the rest. Keep it in the test.

If you cannot write the sentence "this is safe because <runtime fact>", you do not have an assertion. You have a puzzle. Shrink it, as on day 7.

> **From Java.** This is a cast. You already treat casts as a smell. Keep that reflex. TypeScript's `as` is easier to type than a Java cast and just as unchecked.

> **From Python.** `cast(str, value)` is `as`. It does not check. `isinstance` checks. Prefer the check.

## Exercise

`function firstTitle(tasks: readonly { title: string }[]): string | undefined` should return the first title without using `!` and without using `as`. Empty input returns `undefined`.

<details>
<summary>Hint</summary>

`const task = tasks.at(0); if (task === undefined) return undefined; return task.title;`

</details>

<details>
<summary>Answer</summary>

```ts
function firstTitle(tasks: readonly { title: string }[]): string | undefined {
  const task = tasks.at(0);
  if (task === undefined) return undefined;
  return task.title;
}

console.log(firstTitle([{ title: "lab" }]));
console.log(firstTitle([]));
```

The return type includes `undefined`, so the empty case is visible to callers. That is the opposite of `!`, which would have advertised a `string` the function does not always have. An assertion is not a shorter version of this function. It is a different, weaker function.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) covers assertions in the context of the basic types.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) is the alternative: a check the checker can follow.
- [Effective TypeScript](https://effectivetypescript.com/) is blunt about assertions. The "write the sentence" test in this lesson is the practical form of that advice.
