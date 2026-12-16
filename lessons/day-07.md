---
day: 7
week: 1
title: How to read an error
summary: The shape of a TypeScript diagnostic, and a way to shrink it until the mistake is obvious.
minutes: 25
---

A TypeScript diagnostic is a location, a code, and a sentence. Learn to read all three before you change any code.

```text
src/hello.ts:5:13 - error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.

5   console.log(greet(42));
              ~
```

The location is `file:line:column`. The code is `TS2345`. The sentence is the part you can check against the program: an argument is a `number`, and the parameter wanted a `string`. The caret is under the place the checker got stuck. It is sometimes on a consequence rather than on the root cause. When the sentence mentions two types, find both of them in the file before you edit.

The codes are stable enough to search. `TS2322` is "type X is not assignable to type Y" on an assignment. `TS2345` is the same idea for an argument. `TS7006` is an implicit `any`, which means the checker refused to guess a parameter type. `TS2531` and its neighbors are `null` or `undefined` used as if they were present. You do not need to memorize the numbers. You need to notice that the sentence is specific.

When the sentence is long, the useful move is to shrink the example, not to add a cast. Copy the two or three lines into a fresh file. Delete fields until the error remains and the file is short. The short file is the real question. The original file was hiding it inside a project.

A few responses make errors worse:

- Writing `: any` to silence a parameter. Week 2 explains why that turns the checker off for everything that value touches.
- Writing `as string` to force a value into a type. That is an assertion. It overrides the checker. Week 12 is about the rare times it is honest. It is not a way to finish an exercise.
- Catching the error in `try`. Day 6: there is nothing thrown.

This week's scratch project is the place to practice shrinking. Next week starts the types themselves: what the checker infers when you do not annotate, and when an annotation is the point.

> **From Java.** `javac` errors are the same shape: file, line, a reason that names two types. You already know how to read them. TypeScript's reasons are often longer because the types themselves are longer. Shrinking the example is the extra step.

> **From Python.** mypy's messages are the closer cousin. The trap is identical: a huge error on a generic container usually means one inner type is wrong. Isolate that inner type.

## Exercise

Write a three-line file that produces `TS2345`. Read the sentence out loud and point at the two types it names. Then change the file so the error becomes an assignment error instead of an argument error. You are done when you can say which code you got and why the sentence changed.

<details>
<summary>Hint</summary>

An argument error needs a function call. An assignment error needs `=` and a variable with an explicit type. Keep `strict` on, which it already is.

</details>

<details>
<summary>Answer</summary>

```ts-error
function greet(name: string): string {
  return name;
}

greet(42);
```

That is `TS2345`: `number` is not assignable to `string`. The argument is the number. The parameter is the string.

```ts-error
const name: string = 42;
```

That is `TS2322`. Same mismatch, different position: the type on the left of `=` is `string`, and the value on the right is `number`. Searching the code is useful after you can already say that in your own words.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) is where the handbook starts showing these mismatches on purpose.
- The [TSConfig reference](https://www.typescriptlang.org/tsconfig/) documents `strict`, which is why `null` and implicit `any` are errors rather than silent holes.
- Dan Vanderkam's [Effective TypeScript](https://effectivetypescript.com/) treats "understand the error, do not silence it" as a working habit. Week 12 comes back to the mechanics of hard errors. Today, the habit is enough.
