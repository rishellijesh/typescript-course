---
day: 90
week: 13
title: What to learn next
summary: A month of practice after the ninetieth day, and the references that are worth going back to.
minutes: 25
---

Ninety days was a first pass. You can write functions, object types, unions, generics, and a small page. You can read a `tsconfig`. You are not finished, and you do not need another ninety-day tour of the same material. You need to use it on a program that is yours, and to fill the holes that program reveals.

A concrete month, if you want one:

- Week one: rebuild the flash-card quiz with a real prompt, in Node, using `nodenext`. Read one line at a time from the terminal. Keep `play` pure and put the prompt in another file.
- Week two: rebuild the todo list as a page you open locally. Keep the list as data. Add editing a title. Do not add a framework.
- Week three: turn on `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, and `verbatimModuleSyntax` if they are still off. Fix the project without `any` and without `!`.
- Week four: pick one library you actually want, read its types, and write a thin wrapper that returns a `Result` or a typed value instead of `any`.

Syntax you can learn when a program needs it, and not before: decorators, `using` and explicit resource management, JSX in more depth, declaration merging for a library, and the rest of conditional types. The handbook's reference pages are the right place for those, on the day you need them.

The books this course was paced after are still the right longer reads, because this course did not replace them. It gave you enough context that they will read as arguments rather than as a wall of syntax.

- The [handbook](https://www.typescriptlang.org/docs/handbook/intro.html) is the reference to keep open.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/) is a free second explanation when a handbook page does not stick.
- Josh Goldberg's [Learning TypeScript](https://www.learningtypescript.com/) walks the same beginner path in a different voice.
- Boris Cherny's [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) is the one to read when you start caring about project structure and the type system's edges.
- Dan Vanderkam's [Effective TypeScript](https://effectivetypescript.com/) is the one to read when the program works and you want better judgment.

TypeScript 7's compiler is fast, and the language it checks is the one these lessons covered. When version 7.1 or 8 arrives, read the announcement's breaking-changes section before you upgrade a project. You already did that kind of reading on day 78. It is a normal part of using the language, not a sign that the foundations moved.

```ts
type Next = "build a small program" | "read the handbook page you skipped" | "turn on the strict flags";

const next: Next = "build a small program";
console.log(next);
```

Pick the first branch. The other two happen naturally while you do it.

## Exercise

Write a function `plan(choice: "quiz" | "todos" | "library"): string` that returns one sentence describing what you will do this week for that choice. Use a `switch` and a `never` default. Then call it with the project you will actually touch.

<details>
<summary>Hint</summary>

Three cases, then `default: { const leftover: never = choice; return leftover; }`. The sentences are yours. They should name a file or a behavior, not a feeling.

</details>

<details>
<summary>Answer</summary>

```ts
function plan(choice: "quiz" | "todos" | "library"): string {
  switch (choice) {
    case "quiz":
      return "Add a terminal prompt in front of play, and keep play pure.";
    case "todos":
      return "Render the task list from an array, and re-render after each edit.";
    case "library":
      return "Wrap one library call so the rest of the program never sees any.";
    default: {
      const leftover: never = choice;
      return leftover;
    }
  }
}

console.log(plan("quiz"));
```

The default is unreachable until you add a fourth choice and forget the case. That is day 35, still useful on the last day. The sentence you return is a plan only if you do it. The type checker will not open the editor for you tomorrow. You will.

</details>

## Sources

- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) for everything this course narrowed on purpose.
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) for the compiler you installed and for the habit of reading the next announcement.
- [Learning TypeScript](https://www.learningtypescript.com/), [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/), [Effective TypeScript](https://effectivetypescript.com/), and [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/) are the longer texts. None of their wording was copied into these lessons.
