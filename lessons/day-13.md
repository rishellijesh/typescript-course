---
day: 13
week: 2
title: unknown
summary: A type for values you do not trust yet, which refuses to be used until you narrow them.
minutes: 25
---

`unknown` is the honest version of "I don't know." Like `any`, it can hold any value. Unlike `any`, you cannot use it until you prove something about it.

```ts
function lengthOf(value: unknown): number {
  if (typeof value === "string") {
    return value.length;
  }
  return 0;
}
```

Inside the `if`, `value` is a `string`. That is narrowing. The checker followed the runtime test. Outside the `if`, `value` is still `unknown`, and `value.length` is an error. `typeof` is JavaScript. The narrowing is TypeScript understanding that JavaScript.

```ts-error
function lengthOf(value: unknown): number {
  return value.length;
}
```

You can assign anything to `unknown`. You can assign `unknown` to almost nothing, until you narrow.

```ts
const input: unknown = "notes";
const title: string = "ready";
```

`const copy: string = input` would fail. `input` is not known to be a string, even though this particular value is one. The checker uses the type, not the value, once the value has been hidden behind `unknown`.

This is the type to reach for at a boundary: `JSON.parse` (which is typed as returning `any`; you can immediately put the result in an `unknown` variable), a message from another system, a field you have not modeled yet. Hold it as `unknown`, test it, then use the narrowed type.

A useful test for strings, numbers, and booleans is `typeof`. A useful test for "is this an object, and not null" comes in week 5, because `typeof null` is `"object"`. That JavaScript quirk is why a one-line `typeof` check is not an object check. We will write the real one when narrowing has a whole lesson.

Do not convert `unknown` to a specific type with `as`. That is an assertion, and it is a claim with no test. The `if` is the test.

> **From Java.** `unknown` is a bit like `Object` if the compiler refused every method call until you checked and cast, and then checked the cast for you when the test was a `typeof`. You rarely need the cast.

> **From Python.** It is like `object` in a strict type checker: you may receive it, and you may not call `split` on it until you have narrowed it to `str`.

## Exercise

Write `asNumber` that takes `unknown` and returns a `number`. If the value is already a number and is not `NaN`, return it. Otherwise return `0`. `Number.isNaN` is the check for `NaN`. Remember that `typeof NaN` is `"number"`.

<details>
<summary>Hint</summary>

Narrow with `typeof value === "number"` first. Inside that branch you may call `Number.isNaN(value)`.

</details>

<details>
<summary>Answer</summary>

```ts
function asNumber(value: unknown): number {
  if (typeof value === "number" && !Number.isNaN(value)) {
    return value;
  }
  return 0;
}

console.log(asNumber(12));
console.log(asNumber("12"));
console.log(asNumber(Number.NaN));
```

`"12"` is not converted. The function refuses it and returns `0`. Parsing strings is a different function, and it should be named as parsing, not hidden inside a type narrowing helper.

</details>

## Sources

- [Everyday Types on `unknown`](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#unknown) is the handbook section to read beside this lesson.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) is the next handbook chapter. Week 5 follows it slowly. Today you only needed `typeof`.
- [Effective TypeScript](https://effectivetypescript.com/) argues for `unknown` at boundaries. The `asNumber` exercise is this course's small version of that advice.
