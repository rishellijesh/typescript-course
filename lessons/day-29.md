---
day: 29
week: 5
title: Union types
summary: A value that is one of several types, written with |, and the operations that are safe on every member.
minutes: 25
---

A union `A | B` means the value is an `A` or a `B`. You may do only what is safe for both, until you narrow.

```ts
function formatId(id: number | string): string {
  return `id:${id}`;
}

console.log(formatId(4));
console.log(formatId("a-4"));
```

Template holes accept both, because both have a sensible conversion in that position... actually the checker allows `string` and `number` inside a template because each converts to a string in that JavaScript position. You could not call `id.toUpperCase()`, because numbers do not have that method. You could not do `id * 2` in a way that typechecks without a narrow, because strings do not multiply. The safe operations are the intersection of the operations. That is the useful way to remember it.

When you need a member-only operation, test, then use. Week 5's remaining days are those tests. Today, build the union and use only the common part, or return it.

`string | undefined` is the union you already return for "maybe missing." `number | string` is the union for "an id from a form, which might be either." Model the domain. A union of three unrelated things (`number | Date | boolean`) is often a sign that one function is doing three jobs.

Arrays of unions are allowed: `(number | string)[]`. Each element is one or the other, and they may differ. That is not a tuple. A tuple `[number, string]` is one number and one string, in order.

> **From Java.** The closest everyday tool is a common interface. Java unions are not in the language the way you want. People use overloads or a wrapper. TypeScript unions are ordinary, and they are checked. You do not need a visitor yet. A `typeof` test is the visitor.

> **From Python.** `int | str` is the same idea, and a recent Python spells it with the same bar. Narrowing with `isinstance` is next. `typeof` is the small version.

## Exercise

Write `onlyString(value: number | string): string` that returns the value when it is a string and `String(value)` when it is a number. Use a `typeof` test. `String(12)` is `"12"`. That conversion is explicit, which is what we want. `id` inside a template was already a conversion. This function makes it a decision.

<details>
<summary>Hint</summary>

`typeof value === "string"` narrows to `string`. The other branch is `number`, because those are the only two members. You do not need an `else` if you return in the `if`.

</details>

<details>
<summary>Answer</summary>

```ts
function onlyString(value: number | string): string {
  if (typeof value === "string") return value;
  return String(value);
}

console.log(onlyString("Ada"));
console.log(onlyString(12));
```

`String` is the JavaScript function, not the wrapper type. It is a reasonable way to spell "I mean to convert." Hidden conversion inside a template is fine for a log line and a poor way to define a function whose whole job is the conversion.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) introduces unions.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) is the rest of this week. Today is only the `|` itself.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) treats unions as the normal way to model a value with several shapes, which is the habit this course wants before classes.
