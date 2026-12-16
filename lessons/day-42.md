---
day: 42
week: 6
title: Model a task list
summary: Practice day. A discriminated union for a task, a helper to change it, and no mutation of the original.
minutes: 30
---

You can name types, choose between aliases and interfaces, and tell cases apart. Today the domain is a task list with two statuses and a function that completes a task.

A task is either open or done. Both have `id` and `title`. An open task has `kind: "open"`. A done task has `kind: "done"` and `finishedOn: string`. The date is a string so we do not spend the day on `Date`. A function `complete` takes an open task and a date string and returns a done task. It does not change the input object. A function `titles` takes a readonly array of tasks and returns the titles.

Use a type alias for the union. Interfaces for the two arms are optional. A `never` default is optional on a two-line function and required in spirit if you add a third kind later. For `complete`, you do not need a switch if the parameter is the open arm only. That is the better API: you cannot complete a task that is already done, because the type will not let you call it.

Keep the functions pure. Spread the object and set the new fields. The input's `kind` changes in the returned object, not in the original.

## Exercise

Write the types and the two functions. Call `complete` on an open task and pass the result, together with the original, to `titles`. Log both titles... `titles` returns both, since both still have titles. Also log the original `kind` and confirm it is still `"open"`.

<details>
<summary>Hint</summary>

`function complete(task: OpenTask, finishedOn: string): DoneTask` returns `{ ...task, kind: "done", finishedOn }`. The spread copies `id` and `title`. Setting `kind` after the spread overrides the copied `kind`.

</details>

<details>
<summary>Answer</summary>

```ts
interface OpenTask {
  kind: "open";
  id: string;
  title: string;
}

interface DoneTask {
  kind: "done";
  id: string;
  title: string;
  finishedOn: string;
}

type Task = OpenTask | DoneTask;

function complete(task: OpenTask, finishedOn: string): DoneTask {
  return { ...task, kind: "done", finishedOn };
}

function titles(tasks: readonly Task[]): string[] {
  return tasks.map((task) => task.title);
}

const open: OpenTask = { kind: "open", id: "t-1", title: "lab" };
const done = complete(open, "2026-12-16");
console.log(titles([open, done]));
console.log(open.kind);
console.log(done.kind);
```

`open.kind` is still `"open"`. `done` is a different object. `titles` works on the union because `title` is on both arms, so it is safe without narrowing. `finishedOn` is not safe on a `Task` until you have checked `kind`. Try reading it in `titles` and the checker should stop you. That is the model doing its job.

</details>

## Sources

- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) for the discriminant on `kind`.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) for the interfaces and the alias that unions them.
- [Discriminated unions](https://basarat.gitbook.io/typescript/type-system/discriminated-unions) in TypeScript Deep Dive is the pattern this practice is built on.
