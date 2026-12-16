---
day: 34
week: 5
title: Type predicates
summary: A function whose boolean return is also a proof the checker can use at the call site.
minutes: 25
---

A normal function that returns `boolean` does not change the type of its argument at the call site. The checker does not read the body and copy the proof outward. A type predicate is the annotation that says "when I return true, this argument is this narrower type."

```ts
type Student = { name: string; score: number };

function isStudent(value: unknown): value is Student {
  if (typeof value !== "object" || value === null) return false;
  if (!("name" in value) || !("score" in value)) return false;
  return typeof value.name === "string" && typeof value.score === "number";
}

function label(value: unknown): string {
  if (isStudent(value)) return `${value.name}: ${value.score}`;
  return "not a student";
}

console.log(label({ name: "Ada", score: 80 }));
```

`value is Student` is the predicate. Inside `if (isStudent(value))`, `value` is a `Student`. The body of `isStudent` is your responsibility. The checker does not prove that the body matches the predicate. If you `return true` without testing, the predicate is a lie and the call site will trust it. Keep predicates small, and test every field you will use.

The `object` test has to reject `null`, because `typeof null === "object"`. Then `"name" in value` is legal, and the property types still need `typeof`, because `in` does not tell you the property's type when the input was `unknown`.

Use a predicate when the same test appears in more than one place, or when the test is too awkward to inline. Do not hide a simple `typeof value === "string"` in a predicate. The inline test is easier to trust.

A cousin is an assertion function: `function assertStudent(value: unknown): asserts value is Student`, which throws instead of returning false. Day 27's `fail` is the control-flow version. `asserts` is the narrowing version. We will use it lightly in week 12. A predicate that returns boolean is the one to learn first, because the caller stays in charge of the branch.

> **From Java.** This is a cast the compiler believes because you wrote a method whose name is the proof. Java will not check the method either. The difference is the call site looks like `if`, not like a cast.

> **From Python.** `TypeGuard` is the same annotation. The same warning applies: the checker trusts the function.

## Exercise

Write `isScoreList(value: unknown): value is number[]` that accepts only arrays whose every element is a number. Use it to average the list or return `0` when the value is not a score list. `Array.isArray` plus a loop is enough. Reject `NaN` as an element.

<details>
<summary>Hint</summary>

After `Array.isArray(value)`, each element is `unknown` if you annotate the loop carefully... actually an array from `unknown` via `Array.isArray` is `any[]` in TypeScript's standard library. That is an `any` hole. Test `typeof element === "number"` anyway, and do not return the array until every element passed. The predicate's `value is number[]` is what makes the call site safe. The body must earn it.

</details>

<details>
<summary>Answer</summary>

```ts
function isScoreList(value: unknown): value is number[] {
  if (!Array.isArray(value)) return false;
  for (const element of value) {
    if (typeof element !== "number" || Number.isNaN(element)) return false;
  }
  return true;
}

function average(value: unknown): number {
  if (!isScoreList(value) || value.length === 0) return 0;
  let total = 0;
  for (const score of value) total += score;
  return total / value.length;
}

console.log(average([10, 20]));
console.log(average([10, "x"]));
```

`Array.isArray` on `unknown` produces `any[]` in the standard types. The loop's `typeof` test is what keeps the predicate honest. This is one of the few places `any` appears without you writing it. Do not let it leave the function. The return type `value is number[]` is the boundary.

</details>

## Sources

- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) documents type predicates and assertion signatures.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) shows user-defined guards, which is the older name for the same feature.
- [Effective TypeScript](https://effectivetypescript.com/) warns that a guard the checker cannot verify is a cast in a polite coat. The `isStudent` body in this lesson is written out so the coat has to be earned.
