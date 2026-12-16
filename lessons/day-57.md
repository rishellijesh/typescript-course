---
day: 57
week: 9
title: The idea of a type parameter
summary: A placeholder for a type the caller chooses, so one function stays honest for many element types.
minutes: 25
---

`average` works on `number[]` and does not care about students. `first` is different. The first element of a `string[]` is a `string`. The first element of a `Student[]` is a `Student`. The body of `first` is the same either way. A union `string | Student` would be a lie: the array is not mixed. `any` would compile and would forget which array you passed. A type parameter says "this is some type `T`, and the output uses the same `T`."

```ts
function first<T>(values: readonly T[]): T | undefined {
  return values.at(0);
}

console.log(first(["notes", "draft"]));
console.log(first([10, 20]));
```

`<T>` declares the parameter. `readonly T[]` uses it. The return `T | undefined` uses it again. The caller does not write `T` by hand. The checker infers `T` from the argument: `string` for the first call, `number` for the second. You can write `first<string>(["notes"])` when inference is not enough. You rarely need to.

The parameter is a compile-time name. It is erased. JavaScript does not receive `T`. There is one `first` function, and it returns `values.at(0)`, which is `undefined` when the array is empty. The `| undefined` is required because `at` says so. Do not return `T` and then use a cast when the array is empty. The empty case is a real value.

A type parameter is not a value. You cannot write `new T()` or `T.length`. You do not have a constructor unless the caller passed one. If the body needs to build a `T`, the caller must hand you a value or a function that builds one. That limitation is the same idea as Java's type erasure, felt sooner, because TypeScript will not let you pretend the runtime knows `T`.

> **From Java.** `<T>` is the same angle-bracket idea. Java can constrain `T extends Comparable<T>` and still cannot do `new T()` without a class token. TypeScript's inference is usually better. Java's nominal bounds are usually stricter. Constraints are day 59.

> **From Python.** A `TypeVar` named `T`, used in `list[T]` and a return of `T | None`, is the same function. You write it less often in Python because many codebases are untyped. Here it is the normal way to write `first`.

## Exercise

Write `last<T>(values: readonly T[]): T | undefined` using `values.at(-1)`. Call it with a string array and with an empty number array. Log both results.

<details>
<summary>Hint</summary>

`at(-1)` is the last element, or `undefined` when the array is empty. The return type copies that.

</details>

<details>
<summary>Answer</summary>

```ts
function last<T>(values: readonly T[]): T | undefined {
  return values.at(-1);
}

console.log(last(["notes", "draft"]));
console.log(last<number>([]));
```

The empty call needs `<number>` if you want the array to be a number array, because `[]` alone does not say. Passing `[1, 2]` would infer `number` and would not show the empty case. Both calls are in the answer so you see inference and an explicit parameter.

</details>

## Sources

- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) is the handbook chapter for this week.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) introduces generics as reusable type relationships, which is the sentence to keep: the relationship between input and output, not a specific element type.
- [Learning TypeScript](https://www.learningtypescript.com/) and [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) both treat generics as the point where you stop copying functions. `first` is that point.
