---
day: 19
week: 3
title: Tuples
summary: A fixed-length array whose positions have different types, and when an object is the better model.
minutes: 25
---

Day 11 named tuples. Today they earn their keep. A tuple type `[string, number]` means "length 2, position 0 is a string, position 1 is a number."

```ts
type NameScore = [string, number];

function format(row: NameScore): string {
  const [name, score] = row;
  return `${name}: ${score}`;
}

console.log(format(["Ada", 80]));
```

The line `const [name, score] = row` is destructuring. It is JavaScript. The types come from the tuple: `name` is `string`, `score` is `number`. Destructuring an object works the same way (`const { name } = student`). Reach for it when you are about to use a field once and a temporary would only repeat the name.

A tuple is a good fit for a pair that does not deserve a name, or for a known small record you are about to name anyway. It is a bad fit for three or more fields that a reader must remember by position. `["Ada", 80, true]` forces the reader to remember that position 2 is "passed." An object `{ name, score, passed }` names them.

Optional tuple elements exist (`[string, number?]`). Rest elements exist (`[string, ...number[]]`). You will read both in library types. You do not need to write them yet. A function with two parameters is usually clearer than a function that takes a tuple, unless the pair is a real value in your domain (a coordinate, a key and a value, a row from a table).

`as const` on a tuple comes on day 30. Without it, `[1, 2]` may be inferred as `number[]` rather than `[number, number]` in some positions. When you need the tuple, annotate it, as `format`'s parameter does.

> **From Java.** There is no standard pair type everyone uses. A tiny class, or a record, is the Java move. TypeScript's tuple is the lightweight version. When the pair escapes a single function, prefer the object. Records in modern Java are closer to day 15's object types than to tuples.

> **From Python.** `tuple[str, int]` is the direct cousin, including the advice: tuples for a short heterogeneous row, dicts or dataclasses when the fields have names worth keeping.

## Exercise

Write `parseRow` that takes a `string` like `"Ada,80"` and returns a `[string, number]`, or `undefined` if the line does not contain one comma and a numeric score. Do not throw.

<details>
<summary>Hint</summary>

`line.split(",")` returns `string[]`. Check the length. `Number("80")` is `80`. `Number("abc")` is `NaN`. Reject `NaN` with `Number.isNaN`.

</details>

<details>
<summary>Answer</summary>

```ts
function parseRow(line: string): [string, number] | undefined {
  const parts = line.split(",");
  if (parts.length !== 2) {
    return undefined;
  }
  const name = parts[0];
  const score = Number(parts[1]);
  if (name === undefined || name.length === 0 || Number.isNaN(score)) {
    return undefined;
  }
  return [name, score];
}

console.log(parseRow("Ada,80"));
console.log(parseRow("nope"));
```

The `name === undefined` check is there because index access is typed as `string` in our config and as `string | undefined` once `noUncheckedIndexedAccess` is on. Checking it now means week 12 does not break this function. The returned tuple is a reasonable type for one line of a file. A room full of rows should become an array of objects. Day 21 does that.

</details>

## Sources

- [Everyday Types on tuples](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#tuple-types) is the handbook section.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) is the alternative when the positions start needing names.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) discusses tuples beside arrays. The "name them once they leave the function" rule is this course's guideline for the exercise.
