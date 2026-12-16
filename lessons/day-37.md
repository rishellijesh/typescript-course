---
day: 37
week: 6
title: Interfaces
summary: Another way to name an object shape, with a syntax Java programmers will recognize and a structural meaning they should not.
minutes: 25
---

An interface names an object shape.

```ts
interface Student {
  id: string;
  name: string;
  score: number;
}

function passed(student: Student): boolean {
  return student.score >= 60;
}

const ada: Student = { id: "s-1", name: "Ada", score: 80 };
console.log(passed(ada));
```

This is still structural. A value with those three fields is a `Student` even if it never mentioned the interface. The word `interface` does not create a Java-style nominal type. `implements`, in week 7, is a check that a class has the shape. It still does not make the type nominal.

Interfaces can be extended with more fields. You will do that on day 39. They can also be reopened: a second `interface Student { email?: string }` in the same scope adds `email` to `Student`. That is declaration merging. It is useful for libraries that want to let users add fields. It is a surprising way to write application code, because the full shape of `Student` is split across the file. Prefer one interface declaration per name in your own program. If you need another shape, give it another name.

An interface cannot directly name a union. `interface Id = string | number` is illegal. Use a type alias for unions, tuples, and primitives. Use either an interface or an alias for an object. Tomorrow is how to choose.

```ts
interface GradeBook {
  title: string;
  scores: readonly number[];
}

const book: GradeBook = { title: "week 6", scores: [80, 70] };
console.log(book.scores.length);
```

Methods can be written in the interface as `average(): number` or as `average: () => number`. The first form is a method. The second is a function property. For data objects, a function property matches day 28's `Operation`. For classes, the method form is what `implements` expects. We will get there.

> **From Java.** The syntax is the part that should feel comfortable, and the comfort is a trap if it brings nominal typing with it. Two interfaces with the same fields are compatible. A class does not have to say `implements` to be passed where the interface is required.

> **From Python.** `Protocol` is the cousin. A nominal ABC is not. TypeScript interfaces are protocols that you do not have to opt into.

## Exercise

Write an interface `Task` with `id: string`, `title: string`, and `done: boolean`. Write `openTasks` that takes `readonly Task[]` and returns the tasks whose `done` is false. Do not mutate the input array.

<details>
<summary>Hint</summary>

`tasks.filter((task) => !task.done)` returns a new array. The callback's parameter is contextually typed as `Task`.

</details>

<details>
<summary>Answer</summary>

```ts
interface Task {
  id: string;
  title: string;
  done: boolean;
}

function openTasks(tasks: readonly Task[]): Task[] {
  return tasks.filter((task) => !task.done);
}

const tasks: readonly Task[] = [
  { id: "t-1", title: "read", done: true },
  { id: "t-2", title: "exercise", done: false },
];
console.log(openTasks(tasks).map((task) => task.title));
```

`filter` on a `readonly Task[]` returns `Task[]`, a new mutable array. The input is unchanged. `!task.done` is safe because `done` is a real boolean, not a string that happens to be truthy.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) shows interfaces as one of the ways to write an object type.
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) introduces `interface` early, because it is the feature JavaScript does not have.
- [Learning TypeScript](https://www.learningtypescript.com/) separates the interface syntax from the structural behavior. This lesson is that separation.
