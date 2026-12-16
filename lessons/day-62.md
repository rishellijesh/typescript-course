---
day: 62
week: 9
title: keyof in a generic
summary: A function that takes an object and one of its keys, and returns the type of that property.
minutes: 30
---

`keyof T` is the union of the keys of `T`. On `{ name: string; score: number }`, `keyof` is `"name" | "score"`. Inside a generic function, `keyof T` is how you say "a key of whatever object the caller passed."

```ts
function read<T, K extends keyof T>(value: T, key: K): T[K] {
  return value[key];
}

const ada = { name: "Ada", score: 80 };
console.log(read(ada, "name"));
console.log(read(ada, "score"));
```

`K extends keyof T` is the constraint: `K` is not any string. It is one of the keys. `T[K]` is an indexed access type, the type of that property. You will spend more time on both in week 11. Today, use them as the type of a safe property read.

`read(ada, "email")` is an error. `ada.email` would also be an error. The function does not widen the key to `string`. If the key were `string`, `T[string]` would not be the specific property, and the return type would collapse. The constraint is what keeps `read(ada, "name")` a string and `read(ada, "score")` a number.

This is the generic equivalent of "do not take `any` so you can index." The caller and the function agree on which keys exist.

A second use is a function that copies one field:

```ts
function pick<T, K extends keyof T>(value: T, key: K): { [P in K]: T[P] } {
  return { [key]: value[key] } as { [P in K]: T[P] };
}
```

The `as` in that version is a smell. Building a mapped type by hand in week 9 leads to assertions because the checker cannot always see that a computed property matches `T[K]`. Prefer `read` until week 11, where mapped types get a proper lesson. Do not memorize the `pick` body. Memorize `K extends keyof T` and `T[K]`.

> **From Java.** There is no `keyof`. Reflection can list fields at runtime and is not checked. This is a compile-time list of property names. It disappears, and the index operation that remains is an ordinary JavaScript property read.

> **From Python.** `Literal` keys and `TypedDict` are the partial cousin. A function from a dict to the type of one key is more awkward to spell. TypeScript's `T[K]` is the compact form.

## Exercise

Write `field<T, K extends keyof T>(value: T, key: K): T[K]`. Call it on `{ title: "lab", done: false }` with `"done"` and log the result. Confirm, by trying and then deleting, that `"score"` is not accepted. The answer file should contain only the successful call.

<details>
<summary>Hint</summary>

The body is `return value[key]`. Inference fills `T` and `K` from the two arguments.

</details>

<details>
<summary>Answer</summary>

```ts
function field<T, K extends keyof T>(value: T, key: K): T[K] {
  return value[key];
}

const task = { title: "lab", done: false };
console.log(field(task, "done"));
```

`field(task, "done")` is `boolean`. `field(task, "score")` is a type error because `"score"` is not in `"title" | "done"`. The error is the function earning its constraint. A version that took `key: string` would not be able to return `T[K]`, and the checker would be right to refuse.

</details>

## Sources

- [keyof](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html) is the handbook page for the operator.
- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) is the chapter the constraint lives in.
- [Indexed access types](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html) document `T[K]`. Week 11 returns to both. This lesson is the use, not the whole theory.
