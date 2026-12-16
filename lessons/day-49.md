---
day: 49
week: 7
title: A grade book class
summary: Practice day. One class, one invariant, and a method that returns data instead of exposing the array.
minutes: 30
---

Build a `GradeBook` that owns its scores. Callers can add a score only through `add`. Scores outside `0` through `100`, and `NaN`, are rejected by throwing. Callers can read the average and a copy of the scores. They cannot push onto the internal array.

The class should use a `#scores` field. `add` checks, then pushes. `average` returns `0` for an empty book. `snapshot` returns `readonly number[]` by copying (`this.#scores.slice()`). Returning the internal array would let a caller mutate it and skip `add`. The copy is the invariant.

Include a method `count(): number`. Do not add inheritance. Do not add a setter that replaces the whole list unless it runs the same check on every element. One door.

This is the class version of day 21's student scores. The difference is privacy. Day 21 trusted callers because the type was data. Today the class is a boundary.

## Exercise

Write the class and a short script: add `80` and `100`, log `average` and `count`, log the length of a snapshot, and show that the snapshot is a copy by... you cannot push on a `readonly` return. Instead, add another score and show that a snapshot taken earlier still has the old length. Keep the earlier snapshot in a const.

<details>
<summary>Hint</summary>

`slice()` with no arguments copies the array. Store it before the third `add`. Compare lengths.

</details>

<details>
<summary>Answer</summary>

```ts
class GradeBook {
  #scores: number[] = [];

  add(score: number): void {
    if (score < 0 || score > 100 || Number.isNaN(score)) {
      throw new Error("score out of range");
    }
    this.#scores.push(score);
  }

  average(): number {
    if (this.#scores.length === 0) return 0;
    let total = 0;
    for (const score of this.#scores) total += score;
    return total / this.#scores.length;
  }

  count(): number {
    return this.#scores.length;
  }

  snapshot(): readonly number[] {
    return this.#scores.slice();
  }
}

const book = new GradeBook();
book.add(80);
book.add(100);
console.log(book.average());
console.log(book.count());
const earlier = book.snapshot();
book.add(60);
console.log(earlier.length);
console.log(book.count());
```

`earlier.length` is `2`. `book.count()` is `3`. The snapshot did not share the internal array. If `snapshot` had returned `this.#scores`, the lengths would still differ only if the caller did not mutate it. The type `readonly number[]` would discourage mutation and would not stop a cast. The copy is what makes the method honest.

</details>

## Sources

- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) for private fields and methods.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) for `readonly` arrays, which is the type `snapshot` returns.
- [Effective TypeScript](https://effectivetypescript.com/) on not letting `any` and mutable aliases leak out of a boundary. The slice in `snapshot` is that advice in one method.
