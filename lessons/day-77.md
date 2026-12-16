---
day: 77
week: 11
title: When to stop
summary: The type system can express more than your program should. Prefer a type a classmate can read.
minutes: 25
---

You can now write types that build other types. The failure mode is a type that is more clever than the function it describes. A classmate, or you in three weeks, will need to change the function under time pressure. They will delete the clever type and write `any`, and the cleverness will have made the program less typed.

Rules that keep week 11 in proportion:

- Name a domain noun with an interface or a type alias before you derive anything. `Task` is written out. `Preview` may be `Omit<Task, "notes">`.
- One generic function that infers `T` is better than a conditional type that saves a caller from writing `T`.
- A discriminated union plus `if` is better than a mapped type that dispatches on `kind`, until you have several functions that all need the same dispatch table type.
- `satisfies` on a constant object is better than a hand-built mapped type that exists to check the constant.
- If you need a comment to explain a type alias, the alias is too dense or the comment is the documentation of a genuine domain rule. Comments for domain rules stay. Comments that paraphrase `infer` should make you rewrite the type.
- Library code that must be convenient for thousands of callers earns more type machinery than a course project or a class assignment. You are not writing that library this month.

```ts
type Task = { id: string; title: string; done: boolean };

function openTitles(tasks: readonly Task[]): string[] {
  return tasks.filter((task) => !task.done).map((task) => task.title);
}

console.log(openTitles([{ id: "t-1", title: "lab", done: false }]));
```

There is no mapped type in `openTitles`. There should not be. The function is specific, generic only in the sense that `filter` and `map` already are, and a reader can see the result is `string[]`.

When you are about to write `infer`, ask whether `ReturnType<typeof existingFunction>` or a handwritten union would do. When you are about to write a second conditional, stop and write a function. The type system will still be there next week. The program has to be readable this week.

> **From Java.** You already know the feeling of a generic signature that nobody wants to touch. You do not add a type parameter to a class that has one implementation and one call site. The same restraint applies here, with more rope available.

> **From Python.** A hint that needs a paragraph of `TypeVar` machinery for a function used once is the same smell. Write the function. Add the machinery when a second caller needs it.

## Exercise

Look at this type and replace it with a simpler function. The type tries to turn a boolean into `"open" | "done"`. A function can do that in three lines, and the return type can be a handwritten union. Write the function. Do not write a conditional type.

```ts
type StatusOf<T extends boolean> = T extends true ? "done" : "open";
```

The snippet above is a valid type. The exercise is to not use it.

<details>
<summary>Hint</summary>

`function status(done: boolean): "open" | "done"` returns `"done"` when `done` is true.

</details>

<details>
<summary>Answer</summary>

```ts
function status(done: boolean): "open" | "done" {
  if (done) return "done";
  return "open";
}

console.log(status(false));
```

`StatusOf<boolean>` would distribute to `"done" | "open"` as well, and it would not exist at runtime. The function exists at runtime, which is where a task's `done` flag actually is. The union return type still catches a typo like `"opened"`. You gave up nothing you needed.

</details>

## Sources

- [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html) is the feature this lesson asks you to use sparingly.
- [Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html) is the other one.
- [Effective TypeScript](https://effectivetypescript.com/) and [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) both spend pages on type-system power and then tell you to keep public types simple. This lesson is that warning, attached to the tools you just learned.
