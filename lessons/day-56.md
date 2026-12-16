---
day: 56
week: 8
title: Split the grade book
summary: Practice day. The grade book from day 49, divided into a type-friendly module and a class module.
minutes: 30
---

Day 49's `GradeBook` can add a score, reject a bad one, and report an average. Today it lives in two files. `score.ts` exports a type `Score = number` and a function `isScore(value: unknown): value is number` that accepts numbers from 0 through 100 and rejects `NaN`. `grade-book.ts` imports `isScore` and exports the class. `add` uses `isScore` and throws if it returns false.

The class still hides `#scores`. `snapshot` still returns a copy. `average` still returns `0` when empty.

The point of the split is the boundary. `isScore` does not know about the class. The class does not reimplement the range check. A second caller, later, can use `isScore` without constructing a book.

Use `import { isScore } from "./score.js"`. Do not use a default export. Do not create an `index.ts`.

## Exercise

Write the two files. In `grade-book.ts`, construct a book, add `90`, and log the average. The throw message can be `"score out of range"`.

<details>
<summary>Hint</summary>

`isScore` is a type predicate from day 34, even though the true branch's type (`number`) is the same as a number that failed the range. The predicate still documents the check. You may instead return `boolean` without a predicate. Either is honest. The predicate is slightly more than you need, because the narrowed type is still `number`. A boolean is enough. Use a boolean if the predicate feels fake. The range is a value check, not a type narrow. Prefer `boolean`.

</details>

<details>
<summary>Answer</summary>

```ts
// @file score.ts
export function isScore(value: unknown): boolean {
  return typeof value === "number" && !Number.isNaN(value) && value >= 0 && value <= 100;
}

// @file grade-book.ts
import { isScore } from "./score.js";

export class GradeBook {
  #scores: number[] = [];

  add(score: number): void {
    if (!isScore(score)) throw new Error("score out of range");
    this.#scores.push(score);
  }

  average(): number {
    if (this.#scores.length === 0) return 0;
    let total = 0;
    for (const score of this.#scores) total += score;
    return total / this.#scores.length;
  }

  snapshot(): readonly number[] {
    return this.#scores.slice();
  }
}

const book = new GradeBook();
book.add(90);
console.log(book.average());
```

`isScore` takes `unknown` so a JSON value can be checked at the edge, and `add` takes `number` so callers inside the program are already past the primitive check. The range is still enforced in one function. I used `boolean` rather than `value is number` because a failed range check does not produce a different TypeScript type. The predicate would have pretended otherwise.

</details>

## Sources

- [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html) for the import between the two files.
- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) for the private field that stayed private across the move.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) for the choice between a predicate and a boolean, which this answer makes on purpose.
