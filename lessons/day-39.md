---
day: 39
week: 6
title: Extending and intersecting
summary: Build a wider object type from a narrower one, with extends on interfaces and & on aliases.
minutes: 25
---

An interface can extend another interface. The new one has the old fields plus its own.

```ts
interface Person {
  name: string;
}

interface Student extends Person {
  id: string;
  score: number;
}

const ada: Student = { name: "Ada", id: "s-1", score: 80 };
console.log(ada.name);
```

`Student` is a `Person`. A function that takes `Person` accepts a `Student`, by structure, because a student has a `name`. Extending is how you write that relationship in one direction: every student is a person. It does not stop a random `{ name: string }` from being used as a `Person`. Structural typing remains.

A type alias uses an intersection: `A & B` is a type with both sets of members.

```ts
type Person = { name: string };
type Graded = { score: number };
type Student = Person & Graded & { id: string };

const ada: Student = { name: "Ada", id: "s-1", score: 80 };
console.log(ada.score);
```

`&` is not the same symbol as Java's bitwise and, and it is not TypeScript's union. Union is `|` (one of). Intersection is `&` (all of). For object types, intersection feels like "both fields." For unions of primitives, intersection is often `never` (`string & number` is `never`), because no value is both. Do not reach for `&` to mean "either."

Conflicts are errors. If `Person` has `id: string` and you intersect `{ id: number }`, the property becomes `never` or the assignment fails. That is a design clash, not a puzzle to cast your way out of. Rename a field.

Prefer `extends` when you are building a named ladder of interfaces (`Person`, then `Student`). Prefer `&` when you are combining aliases you already have, especially a union with something else... be careful there. `Assignment & { archived: boolean }` adds `archived` to every variant, which is sometimes exactly right. Read it back and check that each variant still has its discriminant.

> **From Java.** `extends` on an interface is the syntax you know. The direction of subtyping still surprises people: the type with more fields is the more specific one, and it is assignable to the type with fewer fields. Java works that way for interfaces too, if you ignore the nominal part. A subclass is a subclass because of the declaration. A TypeScript "subtype" is a subtype because of the fields.

> **From Python.** Subclassing a dataclass adds fields. Intersection is closer to a `Protocol` that inherits another `Protocol`.

## Exercise

Start from `interface Task { id: string; title: string }`. Define `GradedTask` that extends it with `score: number`. Write `heading` that takes a `Task` and returns the title. Pass a `GradedTask` to `heading`.

<details>
<summary>Hint</summary>

The parameter type should be `Task`, not `GradedTask`. The point is that the more specific object is still a task.

</details>

<details>
<summary>Answer</summary>

```ts
interface Task {
  id: string;
  title: string;
}

interface GradedTask extends Task {
  score: number;
}

function heading(task: Task): string {
  return task.title;
}

const graded: GradedTask = { id: "t-1", title: "lab", score: 90 };
console.log(heading(graded));
```

`heading` cannot read `score`, because a plain `Task` has no score. If the function needs the score, its parameter should be `GradedTask`. Do not widen the function to `Task` and then cast. The parameter type is the list of fields you intend to use.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) covers extending interfaces and intersections.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) introduces `&` next to `|`, which is where the mix-up starts.
- [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) spends time on the difference between union and intersection. The one-line reminder in this lesson (one of, versus all of) is the part to memorize.
