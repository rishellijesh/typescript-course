---
day: 35
week: 5
title: Exhaustiveness and never
summary: A final branch that uses never so a new union member becomes a compile error instead of a silent miss.
minutes: 25
---

A discriminated union and a chain of `if` statements can fall through. If the last branch assumes "whatever remains," a new variant is handled by the wrong code and may still typecheck. Assign the remainder to `never`. If a variant remains, the assignment fails.

```ts
type Assignment =
  | { kind: "essay"; words: number }
  | { kind: "quiz"; questions: number };

function effort(assignment: Assignment): number {
  switch (assignment.kind) {
    case "essay":
      return assignment.words;
    case "quiz":
      return assignment.questions;
    default: {
      const leftover: never = assignment;
      return leftover;
    }
  }
}

console.log(effort({ kind: "essay", words: 500 }));
```

In `default`, both kinds have been handled, so `assignment` is `never`. Assigning it to `never` is fine. Returning `leftover` is fine because a function that returns `number` may return `never`: there is no value to disagree. If you add `{ kind: "project"; hours: number }` and forget a case, `assignment` in `default` is the project variant, and it is not assignable to `never`. The error points at the switch you forgot to extend. That is the goal.

The helper form is easier to reuse:

```ts
function unreachable(value: never): never {
  throw new Error("unexpected case");
}
```

Call `return unreachable(assignment)` in the default. The throw also protects you if a JavaScript caller bypasses the types and passes a bad `kind`. The assignment to `never` protects you at compile time. You want both.

Do this for unions that are likely to grow: assignment kinds, payment states, permission roles. Do not do it for `string | number`, where `typeof` already leaves nothing interesting behind.

> **From Java.** A `switch` on a sealed type, plus a default that throws, is the same pattern. Java's newer switches can check exhaustiveness for sealed types. TypeScript's `never` trick is how you ask for that check on a union.

> **From Python.** `assert_never` in the typing module is this helper. People write `raise AssertionError` in the else and then lose the static check. The annotation `never` is the static check.

## Exercise

Take the three-kind `Assignment` from day 31 (`essay`, `quiz`, `project`) and write `effort` so each kind returns `words`, `questions`, or `hours`. Use a `never` default. The function should fail to compile if any one case is deleted. You do not have to demonstrate the broken version in a second file. The working version is the answer.

<details>
<summary>Hint</summary>

Copy the union, switch on `kind`, and end with `default: return unreachable(assignment)` where `unreachable` takes `never`.

</details>

<details>
<summary>Answer</summary>

```ts
type Assignment =
  | { kind: "essay"; words: number }
  | { kind: "quiz"; questions: number }
  | { kind: "project"; hours: number };

function unreachable(value: never): never {
  throw new Error(`unexpected ${JSON.stringify(value)}`);
}

function effort(assignment: Assignment): number {
  switch (assignment.kind) {
    case "essay":
      return assignment.words;
    case "quiz":
      return assignment.questions;
    case "project":
      return assignment.hours;
    default:
      return unreachable(assignment);
  }
}

console.log(effort({ kind: "project", hours: 4 }));
```

Delete the project case and `assignment` in `default` is no longer `never`. That error is the exercise working. Put the case back. The `throw` is what you would hit if a plain JavaScript object with `kind: "lab"` got through. `JSON.stringify` is only there so the message shows the value. It is not a parser.

</details>

## Sources

- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) shows exhaustiveness checking with `never`.
- [Discriminated unions](https://basarat.gitbook.io/typescript/type-system/discriminated-unions) in TypeScript Deep Dive uses the same `never` default. The helper in this lesson is the reusable form of that example.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) defines `never`, which this pattern finally uses for real.
