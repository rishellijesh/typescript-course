---
day: 11
week: 2
title: Arrays
summary: A list type written T[], what inference does with a mixed list, and the first look at a tuple.
minutes: 25
---

An array type is the element type followed by `[]`, or the generic form `Array<Element>`. Prefer `string[]` until generics are familiar. They mean the same thing.

```ts
const titles: string[] = ["notes", "draft"];
titles.push("final");
const first = titles[0];
```

`first` is inferred as `string`. That is a convenience, and it is not the whole truth: an empty array has no element at index `0`, and the access still typechecks. The flag `noUncheckedIndexedAccess`, which `tsc --init` turns on, changes `titles[0]` to `string | undefined`. We are leaving that flag off until week 12 so the early examples stay readable. Remember the hole. If the array might be empty, check `titles.length` or use a method that handles absence.

Inference on a non-empty array of the same kind of value works: `[1, 2, 3]` is `number[]`. A mixed list becomes a union of the element types. Unions are week 5. For today, know that `["notes", 12]` is `(string | number)[]`, and you cannot call a string method on an element without narrowing.

```ts
const mixed = ["notes", 12];
```

An empty array does not infer a useful element type. Annotate it.

```ts
const titles: string[] = [];
```

Arrays are mutable. `push` changes the existing array. `map`, `filter`, and `slice` return a new one. `map` on `number[]` with a callback that returns a string produces `string[]`. The callback's parameter is inferred from the array. You rarely annotate it.

```ts
const titles = ["notes", "draft"];
const lengths = titles.map((title) => title.length);
```

`lengths` is `number[]`.

A tuple is an array with a fixed length and a type for each position. You write it as `[string, number]`.

```ts
const row: [string, number] = ["Ada", 10];
const studentName = row[0];
const studentScore = row[1];
```

`studentName` is `string`. `studentScore` is `number`. Tuples are how you type a pair without inventing a class. They are a poor fit for a list whose length changes. Use an array for that. Day 19 comes back to tuples once objects are in place. Today, recognize the syntax and choose an array unless the positions mean different things.

> **From Java.** `string[]` is closer to `List<String>` than to `String[]`. It grows. There is no separate interface you have to name yet.

> **From Python.** `list[str]` is the cousin of `string[]`. A tuple annotation `tuple[str, int]` is the cousin of `[string, number]`. Python's tuples are a closer match than Java has.

## Exercise

Write `average` that takes `number[]` and returns a `number`. An empty array should return `0`. Do not use `noUncheckedIndexedAccess` as a crutch. The empty case is a runtime concern you handle yourself.

<details>
<summary>Hint</summary>

A loop, or `reduce`, both work. If you use `reduce`, give the initial value `0` so the empty array is defined. The sum divided by the length is the average. Check the length before you divide.

</details>

<details>
<summary>Answer</summary>

```ts
function average(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }
  let total = 0;
  for (const value of values) {
    total += value;
  }
  return total / values.length;
}

console.log(average([10, 20]));
console.log(average([]));
```

`for...of` is JavaScript. The element type is `number` because the array is `number[]`. The empty check is what keeps the division honest. The type did not require it.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) covers arrays and tuples in the same chapter.
- The [`noUncheckedIndexedAccess`](https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess) reference is the flag we are postponing. Read the one-paragraph description so the hole in `titles[0]` is a choice, not a surprise in week 12.
- [Learning TypeScript](https://www.learningtypescript.com/) gives arrays a full chapter later. This lesson is the slice you need before objects.
