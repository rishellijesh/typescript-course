---
day: 26
week: 4
title: Overload signatures
summary: Several call shapes for one function, and why a union parameter is usually the better design.
minutes: 25
---

Java lets you declare several methods with the same name and different parameters. TypeScript can describe several call shapes for one function. The syntax is a list of signatures, then one implementation signature that the body actually uses.

```ts
function format(id: number): string;
function format(id: string): string;
function format(id: number | string): string {
  if (typeof id === "number") return `n-${id}`;
  return `s-${id}`;
}

console.log(format(3));
console.log(format("3"));
```

Callers see the two overload lines. They do not see the implementation line. `format(true)` is an error even though the implementation parameter is `number | string`. The implementation must be compatible with every overload. The body has to handle the union, because at runtime there is one function.

This example did not need overloads. One signature, `format(id: number | string): string`, describes the same calls. Prefer that. Overloads earn their cost when the return type depends on the argument in a way a single signature cannot say, or when a library you do not control is documented as several call patterns.

A union return that depends on the argument is often a generic (week 9) or a simple redesign: two functions, `formatNumber` and `formatString`. Two functions are easier to read, to find, and to test. Overloads hide the real signature at the bottom of a list.

If you write one, keep the list short, and do not overlap the signatures in a way you cannot explain. The checker picks the first matching overload. Order matters. That is a second reason to avoid them until a single signature has actually failed you.

> **From Java.** You will reach for overloads because Java trained you to. In TypeScript the implementation is shared and the signatures are type-level only. A union parameter plus a `typeof` check is the ordinary replacement. Separate functions are the other one.

> **From Python.** `@overload` in the typing module is the cousin, including the rule that the implementation is not the thing callers type against. People overuse it there too.

## Exercise

Rewrite `format` as one signature with a union parameter, keeping the same runtime behavior. Then state one reason the overload list was not buying anything here.

<details>
<summary>Hint</summary>

The return type does not change between the two calls. Both return `string`. A union parameter already allows both arguments.

</details>

<details>
<summary>Answer</summary>

```ts
function format(id: number | string): string {
  if (typeof id === "number") return `n-${id}`;
  return `s-${id}`;
}

console.log(format(3));
console.log(format("3"));
```

The overload list was not changing the return type, and it was not rejecting any argument the union would have accepted except values outside `number | string`, which the union already rejects. Overloads would start to matter if `format(number)` returned a number and `format(string)` returned a string. Even then, two functions would be clearer. Week 9 shows a generic way to tie input and output together when you really have one algorithm.

</details>

## Sources

- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) documents overload signatures and the implementation signature.
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) mentions overloads only in passing. That is a hint about how often you need them.
- Dan Vanderkam's [Effective TypeScript](https://effectivetypescript.com/) is skeptical of overloads that a union would explain. This lesson follows that skepticism with a function small enough to rewrite both ways.
