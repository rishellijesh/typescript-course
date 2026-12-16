---
day: 58
week: 9
title: Generic functions
summary: Infer the type parameter from arguments, and notice when a second parameter is doing a different job.
minutes: 25
---

Most generic functions you write will look like `first`: one parameter, inferred, used in the argument and the return.

```ts
function mapNumbers(values: readonly number[], toText: (value: number) => string): string[] {
  return values.map(toText);
}
```

That is not generic. It only works for numbers. The generic version replaces `number` with `T` and `string` with `R` when the result type is independent.

```ts
function mapList<T, R>(values: readonly T[], toResult: (value: T) => R): R[] {
  return values.map(toResult);
}

const labels = mapList([80, 90], (score) => `score ${score}`);
console.log(labels.join(", "));
```

`T` is `number` and `R` is `string`, both inferred. `labels` is `string[]`. You did not write the angle brackets at the call. Two parameters are justified when the input element and the output element really differ. One parameter is better when they are the same. Do not add `R` to look general.

A function that returns its argument unchanged is the clearest generic:

```ts
function identity<T>(value: T): T {
  return value;
}

const name = identity("Ada");
```

`name` is the literal `"Ada"`, or `string`, depending on inference. The point is that the output type tracks the input. `function identity(value: any): any` would return `any` and the tracking would be gone. Generics are how you stay specific while sharing code.

If inference produces something surprising, annotate the argument, not the world. `mapList<number, string>(scores, ...)` is the explicit form. Use it when a callback's return type is a union and you want to lock it. Do not use it as decoration on every call.

> **From Java.** The compiler infers type arguments on method calls more often than older Java courses admit, and less often than TypeScript does. If you are writing `<String>` at every call, stop and see whether the arguments already say it.

> **From Python.** Two `TypeVar`s, `T` and `R`, on a `map` function are the same pair. Naming them `T` and `R` is a convention, not a rule. `Item` and `Result` are better when the function is long.

## Exercise

Write `keep<T>(values: readonly T[], test: (value: T) => boolean): T[]` that returns a new array of the elements for which `test` is true. Use it to keep scores at least `60`, and to keep titles that contain `"note"`.

<details>
<summary>Hint</summary>

`values.filter(test)` is the body. The two calls should not need explicit type arguments.

</details>

<details>
<summary>Answer</summary>

```ts
function keep<T>(values: readonly T[], test: (value: T) => boolean): T[] {
  return values.filter(test);
}

const scores = keep([50, 60, 90], (score) => score >= 60);
const titles = keep(["draft", "notes"], (title) => title.includes("note"));
console.log(scores);
console.log(titles);
```

`scores` is `number[]`. `titles` is `string[]`. One function, two element types, no `any`. `filter` was already generic. `keep` is what it feels like to write that yourself.

</details>

## Sources

- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) shows generic functions and inference.
- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) is the callback half of `keep`.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) on generics walks through inference with small functions in the same spirit as `identity`.
