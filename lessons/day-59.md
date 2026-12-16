---
day: 59
week: 9
title: Constraints
summary: T extends SomeType limits what callers may pass and what the function body may do.
minutes: 25
---

An unconstrained `T` lets the body do almost nothing with the value, because the body must work for every type. A constraint `T extends Something` says `T` has at least that shape. The body may use the shape. Callers may pass that shape or a more specific one.

```ts
function scoreOf<T extends { score: number }>(value: T): number {
  return value.score;
}

console.log(scoreOf({ name: "Ada", score: 80 }));
```

`T` is inferred as `{ name: string; score: number }`. The constraint is satisfied because that type has a numeric `score`. `scoreOf("Ada")` is an error. Inside the function you may read `value.score` and you may not read `value.name`, because the constraint does not mention `name`.

`extends` here is not class inheritance. It means "assignable to." `T extends string` means `T` is a string or a string literal. `T extends number[]` means `T` is an array of numbers or a tuple of numbers. The same keyword as class `extends`, a different job. The context tells you which.

Constraints are how you avoid `any` when you need one property and you want to keep the rest of the type. If `scoreOf` returned `T` unchanged after checking `score`, the caller would get their full object type back. Returning `number` throws the rest away on purpose.

Do not constrain `T extends any`. That removes the constraint. Do not constrain `T extends object` unless you truly accept every object and will narrow further. A specific shape is the useful constraint.

```ts
function withLabel<T extends { name: string }>(value: T, label: string): T & { label: string } {
  return { ...value, label };
}

const labeled = withLabel({ name: "Ada", score: 80 }, "student");
console.log(labeled.score);
```

The return type is the caller's type plus a label. `labeled.score` still exists because `T` remembered the input. An intersection on the return is the honest "we added a field."

> **From Java.** `T extends Comparable<T>` is the same angle-bracket constraint, and it is nominal. TypeScript's constraint is structural. `{ score: number }` does not name a class the caller must extend.

> **From Python.** `T = TypeVar("T", bound=SupportsScore)` is the bound. Structural protocols match TypeScript's version better than a base class does.

## Exercise

Write `titles<T extends { title: string }>(values: readonly T[]): string[]` that returns each `title`. Pass an array of tasks `{ title: string; done: boolean }` and log the result. The function must not mention `done`.

<details>
<summary>Hint</summary>

`values.map((value) => value.title)` is the body. The constraint is what makes `value.title` legal.

</details>

<details>
<summary>Answer</summary>

```ts
function titles<T extends { title: string }>(values: readonly T[]): string[] {
  return values.map((value) => value.title);
}

const tasks = [
  { title: "read", done: true },
  { title: "exercise", done: false },
];
console.log(titles(tasks));
```

`titles([{ done: false }])` is a type error. The constraint is the requirement. `titles` returning `string[]` rather than `T[]` is a choice: the caller asked for titles, not for the original objects. Return `T[]` only if you filtered and the caller still needs the objects.

</details>

## Sources

- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) documents constraints with `extends`.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) is the shape on the right-hand side of the constraint.
- [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) uses constraints as the way generic functions become useful rather than decorative. `scoreOf` is the smallest useful one.
