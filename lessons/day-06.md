---
day: 6
week: 1
title: Type errors are not exceptions
summary: The checker and the running program fail in different worlds, and mixing them up makes both harder to trust.
minutes: 25
---

Yesterday's config stops a bad file from being emitted. That is a build rule. It is not a runtime safety net. Once `dist/hello.js` exists, Node will run it whether or not the `.ts` file still typechecks. The JavaScript has no types left to consult.

There is a second direction to the same fact. A program can typecheck and still crash.

```ts
function requireName(name: string): string {
  if (name.length === 0) {
    throw new Error("name is empty");
  }
  return name;
}

console.log(requireName("Ada"));
```

`throw` is JavaScript. The checker accepts this function because every path that returns does return a `string`, and the path that throws never returns. At runtime, `requireName("")` raises an exception. TypeScript did not fail. The program did, on a condition the type `string` allows. The empty string is a string.

The reverse is the day 1 example. A JavaScript file that calls `greet(42)` runs. The type error exists only in the `.ts` file, and only when the checker is asked.

So there are two kinds of failure, and they have different tools:

| When | What you use |
| --- | --- |
| The description of the data is wrong | `tsc`, before you run |
| The description was right, and the value is still a bad case | `if`, exceptions, return values, tests |

This course will not pretend types replace tests. A type can say "this is a number" and still allow `NaN`, or say "this is an array of students" and still allow an empty array. Narrow the type when the set of values is part of the meaning. That is most of weeks 5 and 6. Until then, do not catch type errors in `try`. There is nothing to catch. The compiler already reported them, in the terminal, before the program started.

> **From Java.** You already separate compilation failures from exceptions. Keep that separation. TypeScript's exceptions are unchecked in the Java sense: the type of a function does not list what it throws. We will not invent checked exceptions.

> **From Python.** A `TypeError` raised by Python at runtime is the sort of thing the TypeScript checker moves earlier, when the types are precise enough. A `ValueError` for an empty name stays at runtime, as in the example above.

## Exercise

Which of these are type errors, and which are runtime failures waiting for a particular value? Decide for each one. Do not collapse them into one list.

1. Returning a number from a function declared to return `string`.
2. Calling `requireName("")`.
3. Dividing a score by zero.
4. Passing `null` to a parameter of type `string`, with the day 5 config.

<details>
<summary>Hint</summary>

Ask: would `tsc --noEmit` report it for every input, or would the program have to run with a particular value? `null` is not a `string` when `strict` is on. Division by zero is allowed for `number`.

</details>

<details>
<summary>Answer</summary>

1 is a type error. The function's body does not match its return annotation.

2 typechecks and throws when that value shows up.

3 typechecks. In JavaScript, `1 / 0` is the value `Infinity`, not an exception. That is another JavaScript surprise, and it is not a type error. `number` includes `Infinity`.

4 is a type error under `strict`. `null` is its own type. It is not a `string`.

```ts-error
function label(name: string): string {
  return name;
}

label(null);
```

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) separates the types you write from the values JavaScript will still produce.
- Dan Vanderkam's [Effective TypeScript](https://effectivetypescript.com/) presses the same point: code generation does not consult your types. The phrasing in this lesson is this course's, aimed at the `try`/`catch` mix-up.
- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) is the short official statement that types are erased.
