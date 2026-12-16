---
day: 10
week: 2
title: string, number, and boolean
summary: The three primitive types, and the wrapper objects that look like them and are not.
minutes: 25
---

`string`, `number`, and `boolean` are the three primitives you will write every day. They are lowercase on purpose.

```ts
const title: string = "notes";
const pages: number = 12;
const published: boolean = false;
```

`number` is every numeric value JavaScript has in ordinary code: `0`, `12.5`, `NaN`, `Infinity`, and `-0`. It is not Java's `int`. If a value might be `NaN`, the type will not save you. Check with `Number.isNaN` when that matters.

`string` is immutable text, closer to Java's `String` than to a buffer you edit in place. Methods such as `slice` and `toUpperCase` return a new string. Template literals from day 2 produce strings.

`boolean` is `true` or `false`. It is not truthy-in-general. The number `0`, the empty string, `null`, `undefined`, and `NaN` are falsy in an `if`, but none of them is a `boolean`. A function that returns `boolean` should return an actual `true` or `false`, not a value that merely happens to be truthy.

There are also wrapper objects: `String`, `Number`, and `Boolean`, with capital letters. They are rarely what you want. `string` is the primitive. `String` is the type of `new String("notes")`, an object. The primitive is not assignable to a place that demands the object in the way people hope, and the object is a different value at runtime (`typeof new String("a")` is `"object"`). Write the lowercase names.

```ts
const title = "notes";
const kind = typeof title;
```

`typeof` is JavaScript. On these primitives it produces the strings `"string"`, `"number"`, `"boolean"`, and also `"undefined"`, `"object"`, `"function"`, `"symbol"`, and `"bigint"`. TypeScript understands `typeof` in an `if` and narrows the type. That is week 5. Today, know that it is a runtime test, not an annotation.

`bigint` exists for integers bigger than `number` can represent exactly. You will not need it in this course. `symbol` is a unique key. You will not need it yet either.

> **From Java.** `string` is like `String`, `number` is like `double` with no separate `int`, and `boolean` is like `boolean` rather than `Boolean`. There is no autoboxing step you should lean on. Stay with the primitives.

> **From Python.** `str`, `int`/`float`, and `bool` are the cousins. Python's `bool` is a subclass of `int`. TypeScript's `boolean` is not a `number`. `true + true` is a type error here, not `2`.

```ts-error
const total = true + true;
```

## Exercise

Write a function `describe` that takes a `string` title and a `number` pages, and returns a `string` like `"notes (12 pages)"`. Then decide whether `describe("notes", Number.NaN)` is a type error.

<details>
<summary>Hint</summary>

Build the string with a template literal. `NaN` is a `number`. The type system will not reject it.

</details>

<details>
<summary>Answer</summary>

```ts
function describe(title: string, pages: number): string {
  return `${title} (${pages} pages)`;
}

console.log(describe("notes", 12));
```

`describe("notes", Number.NaN)` typechecks. The string it produces is `"notes (NaN pages)"`. If empty titles or `NaN` matter, check them in the function. The types `string` and `number` are too wide to express those rules.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) is the handbook's tour of `string`, `number`, and `boolean`.
- [TypeScript Deep Dive on types](https://basarat.gitbook.io/typescript/type-system/types) covers the primitives and the `typeof` operator.
- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) is the context: these names are erased, and `typeof` is what remains at runtime.
