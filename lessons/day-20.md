---
day: 20
week: 3
title: Index signatures, Object, and object
summary: Three ways to say "some object," and why two of them are almost never what you mean.
minutes: 30
---

An index signature describes a bag of properties with a common value type.

```ts
type ScoreMap = { [name: string]: number };

const scores: ScoreMap = { Ada: 80, Grace: 95 };
const ada = scores.Ada;
```

Any string key is allowed. `ada` is a `number` in our config. The same honesty problem as arrays applies: a missing key is `undefined` at runtime, and `noUncheckedIndexedAccess` will later type it as `number | undefined`. For a map that is allowed to lack keys, that flag is the better model. Until week 12, check the key when absence matters (`Object.hasOwn(scores, name)` or a comparison with `undefined` after you have turned the flag on).

Index signatures are for dictionaries, not for objects with a known set of fields. A `Student` should list `name` and `score`. A map of student ids to scores can use an index signature, or the `Record` utility in week 10. Prefer `Record<string, number>` when you get there. It is the same shape with a name.

Now the traps. `Object`, `object`, and `{}` look like "any object." They are three different types, and none of them means `Student`.

- `object` is any non-primitive: objects, arrays, functions. It is not `string`, `number`, `boolean`, `null`, or `undefined`. You cannot read an arbitrary property on it.
- `{}` is almost everything except `null` and `undefined`. A `string` is assignable to `{}` because JavaScript will box it. This is a classic surprise.
- `Object` (capital O) is the type of the JavaScript `Object` interface, with methods like `toString`. It is similarly wide.

```ts
const box: object = { name: "Ada" };
const wide: {} = "Ada";
```

```ts-error
const box: object = { name: "Ada" };
console.log(box.name);
```

You cannot read `.name` on `object`. The type did not promise that property. If you wanted `name`, write `{ name: string }`.

Do not annotate a parameter as `object` or `{}` because you are in a hurry. `unknown` is the honest "I do not know." A specific object type is the honest "I know the shape."

> **From Java.** `Object` in Java is a nominal root. TypeScript's `object` is a structural "not a primitive." They share a name and not much else. Java's `Map<String, Integer>` is the cousin of `ScoreMap`.

> **From Python.** `dict[str, int]` is `ScoreMap`. `object` in Python's typing is closer to `unknown` plus a few methods than to TypeScript's `object`.

## Exercise

Choose a type for a parameter `input` in `keysOfScores`. The function receives a dictionary of names to numbers and returns the names. Reject `object` and `{}` in a sentence, then write the function. Returning `string[]` from `Object.keys` is fine.

<details>
<summary>Hint</summary>

`Object.keys` is typed as returning `string[]` even when you know the keys more precisely. That is a known limitation. Do not fight it today. The parameter type is the point of the exercise.

</details>

<details>
<summary>Answer</summary>

`object` would not let you treat the value as a dictionary of numbers, and `{}` would also accept a string. The shape you mean is an index signature.

```ts
function keysOfScores(input: { [name: string]: number }): string[] {
  return Object.keys(input);
}

console.log(keysOfScores({ Ada: 80, Grace: 95 }));
```

`Object.keys` is JavaScript. The return type `string[]` is wider than "only the names I just wrote." Week 11 looks at why the checker is cautious there. For a small dictionary, the wide return is acceptable.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) covers index signatures.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) is where `object` is introduced, briefly, and where it is easy to over-read it.
- [Learning TypeScript](https://www.learningtypescript.com/) is careful about `object` versus `Object` versus `{}`. The warnings in this lesson match that care and use this course's examples.
