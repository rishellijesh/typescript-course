---
day: 12
week: 2
title: any
summary: The type that turns the checker off, and why a green build full of any is not progress.
minutes: 25
---

`any` is a type that means "do not check this." A value of type `any` is assignable to almost anything, and almost anything is assignable to `any`. You can call methods on it, index it, and pass it around. The checker steps aside.

```ts
let value: any = "notes";
value = 12;
value = value.notARealMethod();
const title: string = value;
```

That file typechecks. At runtime, `value.notARealMethod` throws, because the string and the number do not have that method. `any` did not describe the value. It suppressed the description.

`any` spreads. A function that takes `any` and returns it passes the hole to every caller. A function that takes `any` and returns `string` is a claim you are not checking. The dangerous direction is `any` flowing into a specific type: the specific type is now a lie, and every later check trusts the lie.

```ts
function lengthOf(value: any): number {
  return value.length;
}
```

`lengthOf(12)` typechecks. It throws at runtime, because numbers do not have `length`. The return annotation `: number` is not a check of the argument. It is a check that the `return` expression is a number, and `any` counts as a number.

Where `any` comes from, besides you typing it:

- An implicit `any` parameter, which `strict` already turns into an error. That is the compiler refusing this hole.
- A JSON parse, a loosely typed library, or `JSON.parse`, which returns `any` in the types shipped with TypeScript. We will deal with that in week 8 and week 12 by narrowing, not by passing the `any` on.
- A forgotten annotation on an empty collection in older code.

The rule for this course: do not write `any`. If you are stuck, write `unknown` (tomorrow) or make the example smaller until the real type is visible (day 7). `any` is a migration tool for JavaScript codebases that already exist. You do not have one of those. You are learning the checker. Silencing it removes the thing you are learning.

> **From Java.** There is no exact equivalent. A raw type (`List` with no type argument) is the closest old habit, and Java warns about it for the same reason. `Object` plus a cast is the other cousin. Both feel like progress and neither is.

> **From Python.** `Any` in a hint, as defined by the typing module, is this same escape hatch. Teams that care about mypy ban it in new code. Do the same here.

## Exercise

Explain, without running it, which lines of this program are checked and which are theater. Then rewrite `lengthOf` so that a number argument is a type error and a string argument still works.

```ts
function lengthOf(value: any): number {
  return value.length;
}

console.log(lengthOf("notes"));
console.log(lengthOf(12));
```

<details>
<summary>Hint</summary>

The parameter type is the hole. The return type is real only if the expression being returned is not `any`. A `string` parameter makes `.length` a number.

</details>

<details>
<summary>Answer</summary>

The return annotation does not check the argument. Both calls typecheck. `lengthOf("notes")` happens to work at runtime and returns `5`. `lengthOf(12)` throws.

```ts
function lengthOf(value: string): number {
  return value.length;
}

console.log(lengthOf("notes"));
```

```ts-error
function lengthOf(value: string): number {
  return value.length;
}

console.log(lengthOf(12));
```

The rewrite is not clever. It is specific. Tomorrow's `unknown` is what you use when the value really could be several types and you are not ready to pick one.

</details>

## Sources

- [Everyday Types on `any`](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#any) is the handbook's own warning.
- Dan Vanderkam's [Effective TypeScript](https://effectivetypescript.com/) treats `any` as the central hazard of the language. This lesson is the short version of that warning, not a substitute for the book.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) puts `any` in the type-system introduction for the same reason: it is part of the language, and it is how you opt out.
