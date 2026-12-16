---
day: 75
week: 11
title: infer
summary: A conditional type can capture a piece of a matched type and use it in the result.
minutes: 25
---

`infer` declares a type variable inside a conditional's `extends` clause. If the match succeeds, you may use that variable in the true branch.

```ts
type ElementOf<T> = T extends readonly (infer E)[] ? E : never;

type N = ElementOf<number[]>;
type S = ElementOf<readonly string[]>;

const numberElement: N = 1;
const text: S = "Ada";
console.log(numberElement, text);
```

`readonly (infer E)[]` means "an array, and call the element type `E`." For `number[]`, `E` is `number`. For a type that is not an array, the condition fails and the result is `never`. `ElementOf<string>` is `never`. That is a signal you matched the wrong kind of input, not a value you can construct.

`ReturnType` and `Parameters` are written with `infer`. A return-type extractor looks like `T extends (...args: never[]) => infer R ? R : never`. You do not need to write that. You need to be able to read `infer` when a library type uses it, and to write one capture when `T[number]` is not expressive enough.

`infer` can appear more than once. Capturing both the argument and the return of a function is how you transform a function type. It is also how types become unreadable. One `infer` per alias is a good limit for this course.

```ts
type Returned<T> = T extends (...args: never[]) => infer R ? R : never;
type R = Returned<(score: number) => string>;

const label: R = "A";
console.log(label);
```

`(score: number) => string` matches, and `R` is `string`. A `number` does not match a function, so `Returned<number>` is `never`. Same pattern as `ElementOf`.

TypeScript 7 infers template-literal pieces by Unicode code point, not by UTF-16 code unit. You will see that on day 76. It does not change `infer` on arrays and functions. It changes `infer` inside `` `${infer Head}${infer Tail}` ``. Old blog posts that show an emoji split into two halves are describing the previous behavior.

> **From Java.** There is no `infer`. Generic method inference is the runtime-free cousin you already use when the compiler fills in `T`. `infer` is that, aimed at a position inside a type match rather than at a method argument.

> **From Python.** There is no widely used equivalent in everyday hints. This is TypeScript-specific reading skill for library types.

## Exercise

Write `type PromiseValue<T> = T extends Promise<infer V> ? V : T`. Annotate a `Promise<number>` extraction as `number` and a plain `string` as `string` (the false branch returns `T` unchanged).

<details>
<summary>Hint</summary>

`const n: PromiseValue<Promise<number>> = 1` and `const s: PromiseValue<string> = "Ada"`. This is a one-level unwrap. `Awaited` unwraps nested promises. Yours does not, on purpose.

</details>

<details>
<summary>Answer</summary>

```ts
type PromiseValue<T> = T extends Promise<infer V> ? V : T;

const n: PromiseValue<Promise<number>> = 1;
const s: PromiseValue<string> = "Ada";
console.log(n, s);
```

`PromiseValue<Promise<Promise<number>>>` is `Promise<number>`, not `number`. One `infer` peeled one layer. `Awaited` repeats the idea until the result is not a promise. Knowing that your alias peels once is more important than making it recursive. Recursive conditional types are where readability goes to die.

</details>

## Sources

- [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html) documents `infer`.
- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) for `ReturnType`, `Parameters`, and `Awaited`, which are the standard-library uses.
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) describes the template-literal `infer` change. Day 76 is the template itself.
