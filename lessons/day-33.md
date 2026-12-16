---
day: 33
week: 5
title: in, instanceof, and truthiness
summary: Three more narrowing tests, including the truthiness test that treats too many values as absent.
minutes: 25
---

`in` tests whether a property name exists on an object. The checker uses it to choose a member of a union.

```ts
type Essay = { words: number };
type Quiz = { questions: number };

function effort(work: Essay | Quiz): number {
  if ("words" in work) return work.words;
  return work.questions;
}

console.log(effort({ words: 800 }));
```

This works when the property names do not overlap. It is weaker than a discriminant. An object can gain a property at runtime that the type did not mention, and two variants can share a field name. Prefer `kind` when you control the data. Use `in` when you are matching shapes you did not design, such as a third-party value.

`instanceof` tests the prototype chain. It is the right narrow for a value that is an instance of a class, or for the built-in classes `Date`, `Error`, `Map`, and `Array`.

```ts
function messageOf(value: string | Error): string {
  if (value instanceof Error) return value.message;
  return value;
}

console.log(messageOf(new Error("nope")));
```

`instanceof` does not work on primitives. `instanceof String` is false for a string literal. Use `typeof` for those. It also lies across windows and iframes, because each has its own `Array` constructor. You will not hit that in this course. You will hit it someday in a browser. `Array.isArray` is the test for arrays.

Truthiness is the `if (value)` test. It narrows out `0`, `""`, `null`, `undefined`, `NaN`, and `false` all at once. That is often more than you meant.

```ts
function lengthOrZero(title: string | undefined): number {
  if (!title) return 0;
  return title.length;
}
```

`!title` treats the empty string as missing. If the empty string is a real title, this function is wrong and the type will not say so, because both `""` and `undefined` make the branch taken, and the other branch really is `string` with the empty string removed... actually after `if (!title) return`, the remaining type is `string`, and the empty string has already been returned as `0`. The bug is in the condition, not in the remaining type. Prefer `title !== undefined` when only `undefined` means missing.

> **From Java.** `instanceof` is the one you know. `in` does not exist. Truthiness does not exist: `if` wants a boolean. TypeScript will let you `if` a string. Be more precise than the language requires.

> **From Python.** `in` is not Python's `in`. It asks about property names, not about array elements. `isinstance` is `instanceof` for objects. Truthiness is Python's `if value`, with the same empty-string hazard.

## Exercise

A value is `string | string[] | undefined`. Write `count` that returns the string's length, the array's length, or `0` for `undefined`. Do not use truthiness. Empty string and empty array must return `0` because their length is `0`, not because they were treated as missing.

<details>
<summary>Hint</summary>

`Array.isArray` narrows to `string[]`. Then `typeof value === "string"`. Then the remainder is `undefined`.

</details>

<details>
<summary>Answer</summary>

```ts
function count(value: string | string[] | undefined): number {
  if (Array.isArray(value)) return value.length;
  if (typeof value === "string") return value.length;
  return 0;
}

console.log(count("Ada"));
console.log(count(["a", "b"]));
console.log(count(""));
console.log(count(undefined));
```

`Array.isArray` comes before `typeof` because an array's `typeof` is `"object"`, not `"string"`, so the order happens to be safe either way here. The habit still stands: test the object cases with a dedicated check, not with truthiness.

</details>

## Sources

- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) documents `in`, `instanceof`, and truthiness.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) on discriminated unions explains why a tag beats `in` when you own the type.
- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) is the reminder that these are JavaScript tests the checker follows, not new runtime operators.
