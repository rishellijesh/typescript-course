---
day: 40
week: 6
title: Enums
summary: A runtime object full of named constants, and the reasons many TypeScript codebases use a literal union instead.
minutes: 25
---

An enum compiles to a real JavaScript object. It is one of the few type features that is not fully erased.

```ts
enum Grade {
  A = "A",
  B = "B",
  C = "C",
  F = "F",
}

function passed(grade: Grade): boolean {
  return grade !== Grade.F;
}

console.log(passed(Grade.A));
```

A string enum is the kind to use if you use one at all. The value at runtime is the string you wrote. A numeric enum (`enum Grade { A, B, C, F }`) assigns `0, 1, 2, 3` and also has a reverse mapping from number to name. That reverse mapping surprises people, and a number from anywhere is awkwardly close to the enum. Avoid numeric enums in new code.

`const enum` is inlined and does not play well with `isolatedModules`, which `tsc --init` turns on. Do not use `const enum`.

A literal union `type Grade = "A" | "B" | "C" | "F"` has no runtime object. You cannot write `Grade.A` unless you also build a constant object. You can write `"A"`. For a value that is already a string in JSON, the union matches the data and the enum makes you convert at the boundary.

When an enum is the better tool: you want a namespace of constants you can pass around as values (`Grade.A`), and you are willing to own the conversion at the edge of the program. When the union is better: the value is data, it is already a string, and a typo should be a type error without a runtime lookup table.

```ts
type GradeName = "A" | "B" | "C" | "F";

function passedName(grade: GradeName): boolean {
  return grade !== "F";
}

console.log(passedName("A"));
```

Both functions are honest. Pick the union for the rest of this course unless an exercise says otherwise. You should still be able to read an enum, because you will meet them.

> **From Java.** Java enums are a class with a fixed set of instances. TypeScript string enums are a bag of string constants with a type. They do not have methods unless you write a function beside them. They are less powerful than you expect, and numeric enums are less safe than you expect.

> **From Python.** `enum.Enum` is a real class. A `Literal` is the union. The same tradeoff applies, and Python's enum is the stronger runtime object.

## Exercise

Rewrite `Grade` as a string union and a plain object that holds the same strings, so callers can still write `Grades.A` without an enum. The object should be `as const`. The union can be derived or written by hand. Written by hand is fine today.

<details>
<summary>Hint</summary>

`const Grades = { A: "A", B: "B", C: "C", F: "F" } as const` gives you the values. `type Grade = "A" | "B" | "C" | "F"` gives you the type. A function takes `Grade`.

</details>

<details>
<summary>Answer</summary>

```ts
const Grades = {
  A: "A",
  B: "B",
  C: "C",
  F: "F",
} as const;

type Grade = "A" | "B" | "C" | "F";

function passed(grade: Grade): boolean {
  return grade !== Grades.F;
}

console.log(passed(Grades.A));
```

`Grades.A` has the literal type `"A"`, which is assignable to `Grade`. There is no reverse mapping and no numeric zero. Week 11 shows how to build the union from the object with `keyof` and `typeof`, so the two cannot drift. Writing both by hand is acceptable while those tools are still ahead.

</details>

## Sources

- [Enums](https://www.typescriptlang.org/docs/handbook/enums.html) is the handbook chapter, including the numeric reverse mapping this lesson tells you to avoid.
- [TypeScript Deep Dive on enums](https://basarat.gitbook.io/typescript/type-system/enums) recommends string enums over numeric enums and explains `const enum`. Isolated modules are why this course skips `const enum`.
- [Effective TypeScript](https://effectivetypescript.com/) is wary of enums that a literal union would replace. The object-plus-union exercise is the replacement.
