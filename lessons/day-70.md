---
day: 70
week: 10
title: Reshape a few domain types
summary: Practice day. Derive public fields, a patch, and a dictionary from one Task type.
minutes: 30
---

Start from one type and derive the rest. Do not restate fields.

```ts
type Task = {
  id: string;
  title: string;
  notes: string;
  done: boolean;
};
```

`Preview` is `Task` without `notes`. `Patch` is a partial of `title`, `notes`, and `done` only, so a caller cannot patch `id`. That is `Partial<Pick<Task, "title" | "notes" | "done">>`, or `Partial<Omit<Task, "id">>`. They match today. `Omit` matches the intent "everything except the id." Use that.

`Counts` is a `Record` of `"open" | "done"` to `number`.

Write `apply(task: Task, patch: Patch): Task` that returns a new task. Write `preview(task: Task): Preview` that copies the public fields. Write `count(tasks: readonly Task[]): Counts` that counts open and done tasks.

No `any`. No classes. The utilities are the lesson.

## Exercise

Implement the types and the three functions. Apply a patch that sets `done` to `true` on one task, preview it, and count a two-task list.

<details>
<summary>Hint</summary>

`apply` is `{ ...task, ...patch }`. Because `Patch` cannot include `id`, the spread cannot replace `id` through the type. `count` can loop and increment. Start from `{ open: 0, done: 0 }`.

</details>

<details>
<summary>Answer</summary>

```ts
type Task = {
  id: string;
  title: string;
  notes: string;
  done: boolean;
};

type Preview = Omit<Task, "notes">;
type Patch = Partial<Omit<Task, "id">>;
type Counts = Record<"open" | "done", number>;

function apply(task: Task, patch: Patch): Task {
  return { ...task, ...patch };
}

function preview(task: Task): Preview {
  return { id: task.id, title: task.title, done: task.done };
}

function count(tasks: readonly Task[]): Counts {
  const counts: Counts = { open: 0, done: 0 };
  for (const task of tasks) {
    if (task.done) counts.done += 1;
    else counts.open += 1;
  }
  return counts;
}

const task: Task = { id: "t-1", title: "lab", notes: "private", done: false };
const next = apply(task, { done: true });
console.log(preview(next));
console.log(
  count([
    task,
    { id: "t-2", title: "read", notes: "", done: true },
  ]),
);
```

`apply(task, { id: "other" })` is a type error. `Patch` is why. `preview` still builds a new object so `notes` is not sitting on the returned value. `Counts` requires both keys, so the zeroed starting object is checked. If you later add a `"archived"` status to the record's key union, the starting object stops compiling until you add a zero. That is a useful break.

</details>

## Sources

- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) for `Partial`, `Omit`, and `Record`.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) for the object `apply` returns.
- [Effective TypeScript](https://effectivetypescript.com/) on deriving types from a single source. `Task` is the source. The other three names are views.
