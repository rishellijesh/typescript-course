---
day: 64
week: 10
title: Partial, Required, and Readonly
summary: Three utilities that rewrite the properties of an object type you already have.
minutes: 25
---

The standard library includes generic types that transform other types. They are ordinary aliases. You can read their definitions later. Today, use three of them and notice that none of them change a value at runtime. A utility type is erased. If you need a runtime copy, you still write the copy.

`Partial<T>` makes every property optional.

```ts
type Student = { id: string; name: string; score: number };

function rename(student: Student, patch: Partial<Student>): Student {
  return { ...student, ...patch };
}

console.log(rename({ id: "s-1", name: "Ada", score: 80 }, { name: "Ada Lovelace" }));
```

`patch` may contain any subset of the fields. The spread applies it. `Partial` does not stop a caller from passing a new `id`. If `id` must stay, `Partial` is the wrong type. Use `Pick` tomorrow, or write `{ name?: string; score?: number }` by hand. `Partial` is a blunt tool. It is the right blunt tool for a draft object and a risky one for a patch that includes identity fields.

`Required<T>` does the opposite: every property is required. It removes `?`. It does not remove `undefined` from a property that was declared `string | undefined`. It only changes optionality.

`Readonly<T>` adds `readonly` to every property. The value is still mutable at runtime if the original object was mutable. The type stops assignment through that type.

```ts
type Student = { id: string; name: string; score: number };

function freezeName(student: Student): Readonly<Student> {
  return student;
}

const fixed = freezeName({ id: "s-1", name: "Ada", score: 80 });
console.log(fixed.name);
```

```ts-error
type Student = { id: string; name: string; score: number };
const fixed: Readonly<Student> = { id: "s-1", name: "Ada", score: 80 };
fixed.name = "Grace";
```

`Readonly` is not `Object.freeze`. `Object.freeze` is the runtime function. Use it when you need the runtime guarantee, and know that it is shallow.

> **From Java.** There is no `Partial`. People write builder methods or a second DTO. `Readonly` is a bit like wrapping a field in an unmodifiable view, without the runtime wrapper.

> **From Python.** `total=False` on a TypedDict is `Partial`. A `Mapping` is the read-only cousin of `Readonly`, and it is a runtime abstraction. These utilities are compile-time only.

## Exercise

Write `type Draft = Partial<{ title: string; body: string }>` and a function `publish(draft: Draft): { title: string; body: string } | undefined` that returns the full object only when both fields are present. Otherwise return `undefined`.

<details>
<summary>Hint</summary>

Check `draft.title !== undefined && draft.body !== undefined`. Inside that branch both are strings, if they were declared as optional strings. Build a new object. Do not return `draft` itself. Its type is still partial.

</details>

<details>
<summary>Answer</summary>

```ts
type Draft = Partial<{ title: string; body: string }>;

function publish(draft: Draft): { title: string; body: string } | undefined {
  if (draft.title === undefined || draft.body === undefined) return undefined;
  return { title: draft.title, body: draft.body };
}

console.log(publish({ title: "notes", body: "hello" }));
console.log(publish({ title: "notes" }));
```

Returning `draft` after the check would still be a type error, because the check narrowed the properties, not the variable's declared type, in a way you can use property by property. Building a new object is the straightforward fix and is also a copy, so later edits to the draft do not change the published value.

</details>

## Sources

- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) is the handbook list this week walks through.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) for optional and readonly properties, which these utilities add or remove.
- [Learning TypeScript](https://www.learningtypescript.com/) introduces the utilities after you can read a generic type. That is why they waited until this week.
