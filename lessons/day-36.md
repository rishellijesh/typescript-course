---
day: 36
week: 6
title: Type aliases
summary: A name for a type, assigned with type, which disappears at runtime and can be a union or an object.
minutes: 25
---

A type alias gives a type a name.

```ts
type StudentId = string;
type Score = number;
type Student = {
  id: StudentId;
  name: string;
  scores: readonly Score[];
};

const ada: Student = { id: "s-1", name: "Ada", scores: [80, 90] };
console.log(ada.name);
```

`StudentId` and `string` are the same type. A function that takes `string` will take a `StudentId`, and the reverse. The alias is for readers. It is not a new nominal type. If you need the checker to reject a raw string where a student id belongs, a one-field object (`{ readonly id: string }`) or a branded type is the tool. Branding is a one-line intersection with a unique phantom property. We will not need it in this course. Mentioning it is enough so you do not expect `type StudentId = string` to behave like a Java class.

Aliases can name unions, tuples, and function types. You have been using them since day 15. The rule for when to bother: name a type when it appears twice, or when the name is the concept (`Assignment`, `Result`). Leave a one-off `{ name: string }` inline when the parameter is the only place it exists and the shape is obvious.

Aliases are erased. You cannot write `instanceof Student`. There is no `Student` at runtime. If you need a runtime test, write a predicate (day 34) or a class (next week).

An alias can refer to itself. A linked list, a tree, or a JSON-ish value uses that. Keep recursive aliases for data that is actually recursive. A student is not recursive.

```ts
type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [key: string]: Json };

const sample: Json = { name: "Ada", scores: [1, 2] };
console.log(typeof sample);
```

`typeof sample` is the JavaScript operator here, so the log is `"object"`. The alias `Json` is gone.

> **From Java.** A type alias is not a class and not a typedef that creates a new type in the way some languages do. It is a name. Java records are closer to a class. Use an alias for a shape. Use a class when you need behavior and identity.

> **From Python.** `type StudentId = str` in a hint is the same kind of alias, and it is also not nominal. Dataclasses are the nominal-ish runtime object.

## Exercise

Name three aliases: `Email` as `string`, `Student` as an object with `name` and `email`, and `Roster` as `readonly Student[]`. Write `names` that takes a `Roster` and returns `string[]`. Then try, in a sentence, to say why passing a plain `string` to a function that wants `Email` still typechecks.

<details>
<summary>Hint</summary>

Aliases of `string` do not create a new type. The object alias is what groups the fields. `names` can `map`.

</details>

<details>
<summary>Answer</summary>

```ts
type Email = string;

type Student = {
  name: string;
  email: Email;
};

type Roster = readonly Student[];

function names(roster: Roster): string[] {
  return roster.map((student) => student.name);
}

const roster: Roster = [{ name: "Ada", email: "ada.example" }];
console.log(names(roster));
```

A function `function send(to: Email)` accepts any `string`, because `Email` is `string`. The name helps a reader and does not protect you from a random string. If that protection matters, the parameter should be an object whose only job is to have been built by a checked constructor, not a renamed primitive.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) uses aliases throughout.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) introduces `type` aliases beside unions.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) on type aliases makes the erasure point that this lesson is built around.
