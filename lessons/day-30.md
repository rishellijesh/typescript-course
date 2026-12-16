---
day: 30
week: 5
title: Literal types and as const
summary: A type that is one exact value, and how as const keeps a literal from widening.
minutes: 25
---

A literal type is a type with one value. `"pass"`, `"fail"`, `60`, and `true` can all be types, not just values.

```ts
type Result = "pass" | "fail";

function report(score: number): Result {
  if (score >= 60) return "pass";
  return "fail";
}

console.log(report(60));
```

Returning `"pending"` is a type error. The union of literals is doing the work an enum would do in Java, without a runtime object. Day 40 compares the two. Prefer the literal union unless you need the enum's runtime value.

Inference interacts with this. `const result = "pass"` is inferred as the literal type `"pass"`, because a `const` cannot be reassigned. `let result = "pass"` is inferred as `string`, because the next assignment might be another string. That widening is why a function returning `let status = "pass"` may be inferred as returning `string` instead of `"pass"`. A return annotation of `Result` stops the widening and checks the body. This is the annotation-as-commitment from day 9, applied to literals.

`as const` asks the checker to keep the narrowest reading of a value.

```ts
const scores = [60, 70] as const;
const row = ["Ada", 80] as const;
```

`scores` is a readonly tuple of the literals `60` and `70`, not `number[]`. `row` is `readonly ["Ada", 80]`. Use `as const` when you are declaring a table of constants. Do not use it to silence an error on data that is not constant. It is not `any`. It is "these values will not change, so remember them exactly."

> **From Java.** `enum` and constant strings are the tools you already have. A TypeScript literal union has no runtime object unless you build one. You cannot loop over `"pass" | "fail"` without listing the values yourself.

> **From Python.** `Literal["pass", "fail"]` is the same type. `Final` is a cousin of `as const`, not a twin. `as const` changes the inferred type of the value it is attached to.

## Exercise

Write a function `direction(input: "n" | "s" | "e" | "w"): string` that returns `"north"`, `"south"`, `"east"`, or `"west"`. A wrong return literal should be a type error, so annotate the return as a union of those four words too.

<details>
<summary>Hint</summary>

A `switch` on `input` with a `return` in each case is clear. The return type is `"north" | "south" | "east" | "west"`.

</details>

<details>
<summary>Answer</summary>

```ts
type Step = "n" | "s" | "e" | "w";
type Name = "north" | "south" | "east" | "west";

function direction(input: Step): Name {
  switch (input) {
    case "n":
      return "north";
    case "s":
      return "south";
    case "e":
      return "east";
    case "w":
      return "west";
  }
}

console.log(direction("n"));
```

The `switch` is exhaustive. If you delete the `"w"` case, the function no longer returns `Name` on every path, and the checker reports it. Day 35 makes that failure even more explicit with `never`. This version is already enough for four literals.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) covers literal types.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) discusses `as const` and fresh literals. The widening story in this lesson is that idea applied to `let` versus `const`.
- [Learning TypeScript](https://www.learningtypescript.com/) gives literal types a chapter of their own because they carry unions. Tomorrow's discriminated unions are why.
