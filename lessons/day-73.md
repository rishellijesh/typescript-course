---
day: 73
week: 11
title: Mapped types
summary: A type that walks each key of another type and builds a property from it.
minutes: 30
---

A mapped type has the shape `{ [K in Keys]: Value }`. `K` runs through the keys. `Partial`, `Readonly`, and `Pick` are mapped types in the standard library. You can write one when the library does not have the transformation you need.

```ts
type Student = { id: string; name: string; score: number };

type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

const draft: Nullable<Student> = { id: "s-1", name: null, score: 80 };
console.log(draft.id);
```

Every property of `Student` is present, and each value may also be `null`. The modifier `?` on the property makes them optional: `{ [K in keyof T]?: T[K] }` is `Partial<T>`. A leading `readonly` makes `Readonly<T>`. You can remove optional with `-?` and readonly with `-readonly`. You will read those in library definitions. You do not need them for the exercise.

Mapping does not run code. `draft` still has to be a real object. The type forced you to include every key and allowed `null`. It did not invent a value.

A mapped type can rename or filter keys. Filtering is a conditional type, which is tomorrow, often written `K extends SomeKey ? ... : never` inside the key position. Until tomorrow, map every key and change the value type only. That covers `Nullable`, a stringify-all-fields experiment, and most of the types you should write by hand. If the mapped type is hard to read, it is the wrong tool. A handwritten type of three fields is better than a clever map nobody on the project wants to touch. Week 11 ends on that point. Today, one map is enough.

```ts
type Flags<T extends string> = {
  [K in T]: boolean;
};

const flags: Flags<"draft" | "archived"> = { draft: true, archived: false };
console.log(flags.draft);
```

`T extends string` lets the keys be a union of string literals. `Record<"draft" | "archived", boolean>` is the same type. Use `Record` when you mean a dictionary. Use a mapped type when the value type depends on the key, which `Record` cannot say. `Nullable` is that case: each value is "the old value, or null," not one fixed type.

> **From Java.** There is no mapped type. Code generation and annotation processors are the heavy cousins. A mapped type is a one-line version that stays inside the type system and cannot contain a bug in a template file. It can contain a bug in the mapping. Keep the mapping short enough to check by eye.

> **From Python.** There is no standard mapped TypedDict. People duplicate fields. This is one of the places TypeScript's type system is larger than Python's.

## Exercise

Write `type Timestamps<T> = { [K in keyof T]: string }` and apply it to `{ created: Date; updated: Date }` as a type annotation on an object whose fields are ISO date strings. `Date` in the input type is only there so the mapping is visible. The values are strings because `Timestamps` says so.

<details>
<summary>Hint</summary>

You do not need a function. `const saved: Timestamps<{ created: Date; updated: Date }> = { created: "2026-12-16", updated: "2026-12-16" }`.

</details>

<details>
<summary>Answer</summary>

```ts
type Timestamps<T> = { [K in keyof T]: string };

const saved: Timestamps<{ created: Date; updated: Date }> = {
  created: "2026-12-16",
  updated: "2026-12-16",
};
console.log(saved.created);
```

The input type's `Date` fields were replaced by `string` in every key. If `Timestamps` had been `Record<string, string>`, extra keys would be open. The mapped type keeps exactly the keys of `T`. That key-preserving behavior is why mapped types exist separately from `Record`.

</details>

## Sources

- [Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html) is the handbook page, including the `readonly` and `?` modifiers.
- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) is the mapped types you already use. Reading `Partial`'s definition after this lesson is worth five minutes.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) introduces mapped types as a loop at the type level. The loop metaphor is right as long as you remember it does not run.
