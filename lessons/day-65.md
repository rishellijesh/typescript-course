---
day: 65
week: 10
title: Pick and Omit
summary: Build a type from a subset of an object's keys, or from everything except a few keys.
minutes: 25
---

`Pick<T, K>` keeps the properties in `K`. `K` is a key or a union of keys. `Omit<T, K>` removes them.

```ts
type Student = {
  id: string;
  name: string;
  email: string;
  score: number;
};

type PublicStudent = Omit<Student, "email" | "score">;
type Named = Pick<Student, "id" | "name">;

const ada: PublicStudent = { id: "s-1", name: "Ada" };
const named: Named = ada;
console.log(named.name);
```

`PublicStudent` and `Named` happen to be the same shape here. The names record the intent. `Omit` says "the full student, without these fields." `Pick` says "only these fields." When the source type gains a field, `Omit` keeps the new field and `Pick` does not. Choose the one that matches what should happen next month.

Prefer `Pick` or `Omit` over repeating a field list when the source type is the real definition. Prefer a handwritten type when the new type is a different concept that only happens to share fields today. Sharing by accident becomes coupling.

These utilities do not copy values. A function that returns `PublicStudent` should build an object that does not include `email`, or a caller can still read `email` at runtime if you returned the original student through a narrower type. Structural typing allows the extra property on the value. If hiding `email` is a real requirement, pick the fields into a new object.

```ts
type Student = {
  id: string;
  name: string;
  email: string;
  score: number;
};
type PublicStudent = Omit<Student, "email" | "score">;

function toPublic(student: Student): PublicStudent {
  return { id: student.id, name: student.name };
}

console.log(toPublic({ id: "s-1", name: "Ada", email: "hidden", score: 80 }).name);
```

Returning `student` itself would typecheck and would leak `email` to any code that still holds the original reference. The leak is a runtime fact. The return type only changes what TypeScript lets you write without a cast.

> **From Java.** A second class with fewer fields is a DTO. You write a mapper. `Pick` is the type of the DTO generated from the original. You still write the mapper. `toPublic` is the mapper.

> **From Python.** `TypedDict` has `Required` and `NotRequired`, not `Pick`. People duplicate the dict definition. `Pick` is the shortcut.

## Exercise

Given `type Task = { id: string; title: string; secret: string; done: boolean }`, define `Preview` as the task without `secret`. Write `preview(task: Task): Preview` that copies the public fields. Log a preview of one task.

<details>
<summary>Hint</summary>

`Omit<Task, "secret">` is the type. The function lists `id`, `title`, and `done` in a new object.

</details>

<details>
<summary>Answer</summary>

```ts
type Task = { id: string; title: string; secret: string; done: boolean };
type Preview = Omit<Task, "secret">;

function preview(task: Task): Preview {
  return { id: task.id, title: task.title, done: task.done };
}

console.log(preview({ id: "t-1", title: "lab", secret: "hidden", done: false }));
```

`Preview` has no `secret` in the type. The new object has no `secret` at runtime either. `Omit` did the first job. The function body did the second. You need both.

</details>

## Sources

- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) defines `Pick` and `Omit`.
- [keyof](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html) is what `K` is constrained to inside those definitions.
- [Effective TypeScript](https://effectivetypescript.com/) prefers derived types over duplicated hand-written ones when the source is real. The warning about leaking extra properties is the structural-typing catch that comes with that advice.
