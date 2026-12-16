---
day: 16
week: 3
title: Optional properties
summary: A property that may be missing, written with ?, and how that differs from a property that is present and undefined.
minutes: 25
---

A property followed by `?` may be absent. The type of a read is the declared type or `undefined`.

```ts
type Student = {
  name: string;
  email?: string;
};

function label(student: Student): string {
  if (student.email !== undefined) {
    return `${student.name} <${student.email}>`;
  }
  return student.name;
}

console.log(label({ name: "Ada" }));
console.log(label({ name: "Ada", email: "ada.example" }));
```

The address in the example is fictional. The check is the point: before the `if`, `student.email` is `string | undefined`. Inside it, the checker treats it as `string`.

Optional is not the same thing as a required property of type `string | undefined`, once you turn on `exactOptionalPropertyTypes`. With the flag off, which is our setting until week 12, both of these are accepted on `email?: string`:

```ts
type Student = {
  name: string;
  email?: string;
};

const absent: Student = { name: "Ada" };
const explicit: Student = { name: "Ada", email: undefined };
```

With `exactOptionalPropertyTypes` on, the second line is an error. The flag says `?` means "missing," not "present and set to `undefined`." `tsc --init` enables it. Our small config does not, yet. Write calls that omit the property rather than passing `undefined`, so the later flag does not break your habit.

Do not use optional properties for data that is always conceptually there and only sometimes loaded. That is usually `T | undefined` on a required property, or a separate "loaded" state. Optional is for fields that the domain really does allow you to leave out, such as an email you do not have.

> **From Java.** This is not overloading, and it is not `Optional<String>` unless you build that yourself. It is a field that might not be on the object. JSON APIs use that shape constantly.

> **From Python.** A dataclass field with a default of `None` is the rough cousin. Callers can omit it. TypeScript's `?` is specifically about property presence.

## Exercise

Extend `Student` with an optional `nickname`. Write `displayName` that returns the nickname when it is present and the name otherwise. Call it twice: once with a nickname, once without. Do not pass `nickname: undefined`.

<details>
<summary>Hint</summary>

`student.nickname !== undefined` is the narrow. Inside the branch the type is `string`.

</details>

<details>
<summary>Answer</summary>

```ts
type Student = {
  name: string;
  nickname?: string;
};

function displayName(student: Student): string {
  if (student.nickname !== undefined) {
    return student.nickname;
  }
  return student.name;
}

console.log(displayName({ name: "Ada", nickname: "A" }));
console.log(displayName({ name: "Ada" }));
```

Both calls omit nothing they have to provide. `name` stays required. A student with no name is a different type, not an optional field you paper over at the call site.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) documents optional properties.
- [`exactOptionalPropertyTypes`](https://www.typescriptlang.org/tsconfig/#exactOptionalPropertyTypes) is the stricter reading we will turn on in week 12.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) introduces `undefined`, which is the other half of every optional read.
