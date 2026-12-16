---
day: 68
week: 10
title: ReturnType, Parameters, and InstanceType
summary: Read the types off a function or a constructor you already wrote, instead of repeating them.
minutes: 25
---

When a function is the source of truth, you can ask the checker for its parameter list and its return type.

```ts
function letter(score: number): "A" | "B" | "C" | "F" {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  return "F";
}

type Letter = ReturnType<typeof letter>;
type LetterArgs = Parameters<typeof letter>;

const grade: Letter = letter(91);
const args: LetterArgs = [80];
console.log(grade, args[0]);
```

`typeof letter` is the type of the function value. `ReturnType` of that is `"A" | "B" | "C" | "F"`. `Parameters` is a tuple of the arguments, here `[score: number]`. If you change `letter`'s return type, `Letter` changes with it. That is the point. A handwritten copy of the union will drift.

`InstanceType<typeof Student>` is the instance type of a constructor. You already have the class name for that. `InstanceType` earns its place when the constructor is a value you received, not a class you declared in the same file. You can skip it until you see it in a library's types. Recognizing it is enough.

```ts
class Student {
  constructor(readonly name: string) {}
}

type StudentInstance = InstanceType<typeof Student>;
const ada: StudentInstance = new Student("Ada");
console.log(ada.name);
```

Do not use `ReturnType` to avoid naming a type that is part of your domain. `Task` should be a type you wrote, not `ReturnType<typeof createTask>`, unless `createTask` is genuinely the definition. Utility types are for derivation. They are a poor place to hide the main nouns of the program.

`Parameters` is handy in tests: build the argument tuple, pass it with a spread. It is rarely needed in production code. If you are reaching for it every day, the function's parameters should probably be a single object type you can name.

> **From Java.** Reflection can inspect a method at runtime and is not checked against a rename as tightly as you want. `ReturnType` breaks the build when the function changes. It is a compile-time query.

> **From Python.** `typing.get_type_hints` is a runtime cousin and it is less reliable. TypeScript's version is only a type. There is nothing to call at runtime.

## Exercise

Write `function divide(left: number, right: number): number | undefined` that returns `undefined` when `right` is `0`. Define `type Division = ReturnType<typeof divide>`. Write `function show(result: Division): string` that returns `"(undefined)"` when the result is `undefined` and `String(result)` otherwise.

<details>
<summary>Hint</summary>

`Division` is `number | undefined` because that is what `divide` returns. `show` should not call `divide`. It only formats the result type.

</details>

<details>
<summary>Answer</summary>

```ts
function divide(left: number, right: number): number | undefined {
  if (right === 0) return undefined;
  return left / right;
}

type Division = ReturnType<typeof divide>;

function show(result: Division): string {
  if (result === undefined) return "(undefined)";
  return String(result);
}

console.log(show(divide(4, 2)));
console.log(show(divide(4, 0)));
```

If `divide` later returns a `Result`, `show`'s parameter changes with it and the body may fail to compile. That failure is the derivation working. Update `show` then. Do not replace `Division` with `any` to keep `show` quiet.

</details>

## Sources

- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) defines `ReturnType`, `Parameters`, and `InstanceType`.
- [`typeof` types](https://www.typescriptlang.org/docs/handbook/2/typeof-types.html) are the `typeof letter` half. Day 71 spends longer there.
- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) is why these utilities can accept a function type at all.
