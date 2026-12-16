---
day: 18
week: 3
title: readonly
summary: A property or an array you can read and must not write, as a type-level promise.
minutes: 25
---

`readonly` on a property means the checker will reject assignment. It is erased. At runtime the property is an ordinary property, and JavaScript will still allow a write if you get hold of the object through a less strict type.

```ts
type Student = {
  readonly id: string;
  name: string;
};

const ada: Student = { id: "s-1", name: "Ada" };
ada.name = "Ada Lovelace";
```

```ts-error
type Student = {
  readonly id: string;
  name: string;
};

const ada: Student = { id: "s-1", name: "Ada" };
ada.id = "s-2";
```

Use `readonly` for values that identity depends on: ids, keys, anything a caller would be surprised to see change. It is not a security boundary. It is a compiler promise about the type you are holding.

Arrays have a readonly form, `readonly string[]`. You can read and you can use methods that return new arrays. You cannot `push`, assign an index, or `pop`.

```ts
function total(values: readonly number[]): number {
  let sum = 0;
  for (const value of values) {
    sum += value;
  }
  return sum;
}

console.log(total([1, 2, 3]));
```

A `number[]` is assignable to `readonly number[]`, because the function promises not to mutate and a mutable array can be read. The other direction is rejected: a `readonly number[]` cannot be passed to a function that might `push`. That is the point of taking `readonly` in parameters. Do it when the function only reads. Callers with a readonly array can then use your function, and callers with a normal array still can.

`ReadonlyArray<number>` is the same type as `readonly number[]`.

> **From Java.** `final` on a field is the cousin of `readonly`, with the same limitation: it stops assignment through that reference, not deep mutation of an object the field points at. `readonly string[]` does not freeze the strings. Strings are already immutable. `readonly Student[]` does not freeze the students' names.

> **From Python.** A tuple is immutable at runtime. `readonly` is not. It will not stop a determined write from JavaScript. Prefer it as API documentation the checker enforces on TypeScript callers.

## Exercise

Write `firstTitle` that takes `readonly string[]` and returns `string | undefined`. It must not mutate the array. Call it with a normal `string[]` and confirm that call is allowed.

<details>
<summary>Hint</summary>

Check `titles.length` before reading index `0`, or use `titles.at(0)`, which is typed as `string | undefined` even without `noUncheckedIndexedAccess`.

</details>

<details>
<summary>Answer</summary>

```ts
function firstTitle(titles: readonly string[]): string | undefined {
  return titles.at(0);
}

const titles: string[] = ["notes", "draft"];
console.log(firstTitle(titles));
console.log(firstTitle([]));
```

`titles.at` is JavaScript. The mutable array is accepted because the parameter is readonly. If the parameter had been a mutable `string[]`, a caller who only has `readonly string[]` would be stuck, and this function would not need the extra permission.

</details>

## Sources

- [Object Types on readonly](https://www.typescriptlang.org/docs/handbook/2/objects.html#readonly-properties) covers properties.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) shows `readonly` arrays.
- [Learning TypeScript](https://www.learningtypescript.com/) treats readonly as one of the type modifiers worth learning before generics. Week 10's `Readonly<T>` utility builds on this lesson.
