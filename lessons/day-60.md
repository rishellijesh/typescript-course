---
day: 60
week: 9
title: Generic types
summary: A type alias or interface can take a type parameter, so a box or a result can carry a payload type.
minutes: 25
---

A generic type is a shape with a hole. The caller fills the hole.

```ts
interface Box<T> {
  value: T;
}

const count: Box<number> = { value: 3 };
const title: Box<string> = { value: "notes" };

function unbox<T>(box: Box<T>): T {
  return box.value;
}

console.log(unbox(count));
```

`Box<number>` and `Box<string>` are different types. You cannot assign one to the other. `unbox` puts the parameter back on the function so the return type follows the box you actually passed. Writing `function unbox(box: Box<string>): string` would refuse the number box. The generic function is the one that matches the generic type.

Interfaces and aliases both take parameters. `type Box<T> = { value: T }` is the same shape. Use the alias when the box is data. Use the interface when a class will implement `Box<T>`.

A generic type with no constraint accepts any payload, including `undefined` if you pass it. If a box must always have a value, do not use `Box<T | undefined>` as the only way to say empty. A union of two boxes, full and empty, is often clearer. Day 63 builds that as a result type.

Defaults exist: `type Box<T = string> = { value: T }`. Then `Box` means `Box<string>`. Defaults hide the parameter at some call sites and confuse readers who do not know the default. Skip defaults until a parameter is almost always the same type. We will not use one in the exercises.

> **From Java.** `Box<T>` is a generic interface. The difference you will feel: there is no `Box<?>` wildcard in the Java sense. TypeScript uses `Box<unknown>` when the payload is not known, and `Box<number>` when it is. Invariance is also less of a daily topic. Read-only arrays are the place covariance shows up, and we already used `readonly T[]`.

> **From Python.** `class Box(Generic[T])` or a typed dict with a type variable is the cousin. The erasure is similar. You do not recover `T` at runtime by inspecting the box.

## Exercise

Write `type Pair<A, B> = { first: A; second: B }` and a function `swap` that takes a `Pair<A, B>` and returns a `Pair<B, A>`. Call it with `{ first: "Ada", second: 80 }`.

<details>
<summary>Hint</summary>

`function swap<A, B>(pair: Pair<A, B>): Pair<B, A>` returns `{ first: pair.second, second: pair.first }`.

</details>

<details>
<summary>Answer</summary>

```ts
type Pair<A, B> = { first: A; second: B };

function swap<A, B>(pair: Pair<A, B>): Pair<B, A> {
  return { first: pair.second, second: pair.first };
}

const swapped = swap({ first: "Ada", second: 80 });
console.log(swapped.first);
console.log(swapped.second);
```

`swapped.first` is a number. `swapped.second` is a string. The type followed the swap. A non-generic `Pair` of `string | number` in both positions would have compiled and would have forgotten which side was which.

</details>

## Sources

- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) covers generic types as well as generic functions.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) is the body of `Box` and `Pair`.
- [Learning TypeScript](https://www.learningtypescript.com/) moves from generic functions to generic types in that order, which is the order this week uses.
