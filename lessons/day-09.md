---
day: 9
week: 2
title: Annotations
summary: Where to write a type on purpose, and the two places an annotation changes the meaning of the line.
minutes: 25
---

An annotation is a type you write yourself, with a colon. It does two different jobs, and it helps to keep them apart.

The first job is a check. You believe the value has a type, and you ask the checker to confirm.

```ts
const score: number = 10;
```

If the right-hand side were `"10"`, this line would be an error. The annotation did not convert the string. It refused it. There is no cast here.

The second job is a commitment about a name that does not have a value yet, or about a boundary the checker cannot see across.

```ts
function formatScore(score: number): string {
  return `score: ${score}`;
}
```

Parameters are the important case. The caller has the value. The function body does not, until the call happens. Without an annotation, `strict` reports `TS7006` (implicit `any`) rather than guessing. Return annotations are optional when the body makes the type obvious, and useful when you want the function's promise to be checked against the body. If you annotate `: string` and return a number, the error is inside the function, which is where you can fix it. If you omit the return annotation, the error appears at the caller, which is a worse place to discover that you returned the wrong thing.

```ts-error
function formatScore(score: number): string {
  return score;
}
```

Annotate:

- Function parameters, always, in this course.
- Return types on functions you export, and on any function where the body is long enough to hide a mistake.
- Empty arrays and objects.
- `let` bindings that are assigned later.
- Public fields, when we get to classes.

Do not annotate a `const` whose initializer is a string, number, or boolean, unless you are deliberately widening it (`const code: string = "A"` so that a later reassignment... which `const` will not allow anyway). Widening with `let` is the real case: `let code: string = "A"` lets you assign `"B"` later. `let code = "A"` may be inferred as the literal `"A"`, and `"B"` will not fit. If that sentence is murky, leave it until day 30. The practical rule today is small: annotate boundaries, trust inference on obvious locals.

> **From Java.** The annotation goes after the name (`score: number`), not before it (`number score`). Return types go after the parameter list, not before the name. That swap is the whole syntax change.

> **From Python.** The colon is the same idea as a hint (`score: int`). TypeScript checks it by default. A wrong hint is a failed build, not a comment the interpreter ignores.

## Exercise

This function is missing the annotations this course asks for. Add them. The body should keep its current behavior: a non-negative input comes back unchanged, and a negative input comes back as `0`.

```ts-error
function clampAtZero(value) {
  if (value < 0) {
    return 0;
  }
  return value;
}
```

<details>
<summary>Hint</summary>

Both the parameter and the return value are numbers. Write both annotations even though the return could be inferred. The point of the return annotation is to lock the promise.

</details>

<details>
<summary>Answer</summary>

```ts
function clampAtZero(value: number): number {
  if (value < 0) {
    return 0;
  }
  return value;
}

console.log(clampAtZero(-3));
console.log(clampAtZero(4));
```

`clampAtZero("4")` is now a type error at the call. Without the parameter annotation, the file would not have compiled under `strict` at all.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) shows annotations on variables and on functions.
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) is a compact picture of where the colons go.
- Josh Goldberg's [Learning TypeScript](https://www.learningtypescript.com/) spends real time on "annotate the boundary." The rule in this lesson is the same priority, written for this course.
