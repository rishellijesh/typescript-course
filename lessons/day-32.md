---
day: 32
week: 5
title: Narrowing with typeof and equality
summary: The two tests the checker follows most often, and the one equality to be careful with.
minutes: 25
---

Narrowing is the checker using a runtime test to pick a smaller type inside a branch. You saw `typeof` on day 13 and day 29. The full set of `typeof` results you care about is `"string"`, `"number"`, `"boolean"`, `"undefined"`, `"object"`, `"function"`, `"symbol"`, and `"bigint"`.

```ts
function double(value: number | string): number | string {
  if (typeof value === "number") return value * 2;
  return value + value;
}

console.log(double(3));
console.log(double("ab"));
```

In the `if`, `value` is `number`. In the other path, `value` is `string`, because the union only had those two members and the number case returned. Equality narrows the same way when you compare to a literal, to `null`, or to `undefined`.

```ts
function lengthOf(title: string | undefined): number {
  if (title === undefined) return 0;
  return title.length;
}
```

After `title === undefined` returns, `title` is `string`. `title == null` would also catch `null`, because `==` treats `null` and `undefined` as equal. It is the one place this course allows `==`, and only if you meant both. Prefer `=== undefined` or `=== null` when only one of them is in the union. You can see which one is in the type. Use that one.

A test the checker does not understand does not narrow. `title.length > 0` tells you something at runtime and does not change `title`'s type. A helper function that returns `boolean` does not narrow either, unless it is a type predicate. That is day 34. If you extract a check and the type stays wide, you have not done anything wrong at runtime. You have lost the proof. Inline the test, or write the predicate.

```ts
function label(value: string | number): string {
  if (typeof value === "string") return value;
  return String(value);
}
```

Assignments can narrow too. After `let value: string | number = pick()`, a line `value = "ok"` narrows later uses until the next assignment. Do not rely on that for anything subtle. A new binding with a narrow type is easier to read.

> **From Java.** `instanceof` is the test you know. `typeof` is for primitives. `instanceof` arrives tomorrow, for classes. Equality to a constant is the discriminant test from yesterday.

> **From Python.** `isinstance(value, str)` is `typeof value === "string"`. Python's `is None` is `=== undefined` or `=== null`, and you have to know which absence you used.

## Exercise

Write `present(value: string | null | undefined): string` that returns the string when there is one and `"(missing)"` otherwise. Use two equality tests or one carefully chosen test. Say which absence values your test handles.

<details>
<summary>Hint</summary>

`value == null` is true for both `null` and `undefined`, and false for a string, including `""`. The empty string is present. Do not treat it as missing.

</details>

<details>
<summary>Answer</summary>

```ts
function present(value: string | null | undefined): string {
  if (value == null) return "(missing)";
  return value;
}

console.log(present("Ada"));
console.log(present(null));
console.log(present(undefined));
console.log(present(""));
```

`==` is intentional here because the union contains both `null` and `undefined`, and both mean missing. `=== undefined` alone would leave `null` in the other branch, and `value.length` would not typecheck until you also excluded `null`. The empty string falls through to `return value`, which is what we want.

</details>

## Sources

- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) is the handbook chapter. `typeof` and equality are its first tools.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) defines the primitive types those `typeof` strings correspond to.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) shows the same control-flow analysis with smaller examples. The `== null` exception is called out there and in the handbook. It is still the only `==` this course wants.
