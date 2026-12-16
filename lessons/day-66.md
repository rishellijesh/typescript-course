---
day: 66
week: 10
title: Record
summary: A dictionary type with a key union and a value type, and the difference between a fixed set of keys and string.
minutes: 25
---

`Record<K, V>` is an object type whose keys are `K` and whose values are `V`. `Record<string, number>` is a dictionary. `Record<"draft" | "final", number>` is an object that must have both of those keys.

```ts
type Status = "draft" | "final";
type Counts = Record<Status, number>;

const counts: Counts = { draft: 2, final: 1 };
console.log(counts.draft);
```

Missing `final` is an error. An extra key in a fresh literal is the excess-property check from day 17. This is the right type for a table you intend to fill in completely: counts per status, a label per command, a handler per kind.

`Record<string, number>` allows any key and, in our config, types a read as `number` even when the key is absent at runtime. Prefer a specific key union when the keys are known. Prefer `Map` when the keys are not property names (arbitrary strings from users, keys you delete, keys that are not strings). A `Map<string, number>` has `.get`, which returns `number | undefined`. That API tells the truth about missing keys more clearly than an index signature does.

```ts
const scores = new Map<string, number>();
scores.set("Ada", 80);
console.log(scores.get("Ada"));
console.log(scores.get("Grace"));
```

`Record` does not create a `Map`. It is a type for plain objects. Day 41 used it with `satisfies` so a constant object was checked against a dictionary without losing its keys. That combination is still the right one for a fixed table you want autocomplete on.

> **From Java.** `Record` is not a Java record. The name collision is unfortunate. Java's `Map<String, Integer>` is `Map<string, number>`. A Java record is closer to a TypeScript object type. Say "dictionary type" in your head when you read `Record`.

> **From Python.** `dict[str, int]` is `Record<string, number>`. A `TypedDict` with a fixed set of keys is `Record` of a union, or a normal object type. `TypedDict` is often the closer match for `Counts`.

## Exercise

Write `type Kind = "essay" | "quiz"` and `type Effort = Record<Kind, number>`. Write `total(effort: Effort): number` that adds the two fields. A value missing `quiz` should not be accepted. Do not use a `Map`.

<details>
<summary>Hint</summary>

`effort.essay + effort.quiz` is safe because both keys are required. There is no `undefined` to handle until `noUncheckedIndexedAccess`, and these are named properties, not an index signature, so they stay `number` even then.

</details>

<details>
<summary>Answer</summary>

```ts
type Kind = "essay" | "quiz";
type Effort = Record<Kind, number>;

function total(effort: Effort): number {
  return effort.essay + effort.quiz;
}

console.log(total({ essay: 2, quiz: 1 }));
```

`total({ essay: 2 })` is a type error. The missing key is the bug `Record<Kind, number>` is there to catch. `Record<string, number>` would have accepted the incomplete object and failed later, or returned `NaN` if you added `undefined`. Known keys should look like known keys.

</details>

## Sources

- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) defines `Record`.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) on index signatures, which are the loose form of a string-keyed `Record`.
- [The `satisfies` operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator) from day 41 is the other half of a fixed table.
