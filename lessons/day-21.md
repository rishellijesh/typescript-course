---
day: 21
week: 3
title: Model a student record
summary: A short practice day. Turn a handful of fields into a type, a function, and one honest absence.
minutes: 30
---

This week was shapes. Today you use them on a record you could imagine storing. No new syntax. The work is choosing types that match the domain instead of matching the first thing that compiles.

A student, for this exercise's world:

- `id` is a string that never changes.
- `name` is a string and is required.
- `email` may be missing.
- `scores` is a list of numbers. It may be empty. Callers must not need to mutate it through this type.

A function `averageScore` takes a student and returns a number. An empty score list returns `0`. A function `withScore` takes a student and a number and returns a new student with that score appended. It does not change the student it was given.

That second function is the interesting one. Arrays are mutable. If you `push` onto `student.scores`, every other holder of that array sees the change. Build a new array and a new object instead.

```ts
type Student = { scores: readonly number[] };

function nextScores(student: Student, score: number): number[] {
  return [...student.scores, score];
}
```

`...` is spread. It copies the elements into a new array. It is JavaScript. The object spread `{ ...student, scores: nextScores(student, score) }` copies the other fields and replaces `scores`. The original `student` is untouched.

`id` can be `readonly` on the type. The spread still copies it. `readonly` stops `student.id = "other"` through a `Student` reference. It does not stop someone from building a new object with a different id. If changing id should be impossible even then, do not write a function that returns a student with a new id. The type system will not invent that rule for you.

## Exercise

Write the `Student` type, `averageScore`, and `withScore` to the description above. Include one call of each function. Then answer this in a sentence: why is `email` optional instead of `string | null`?

<details>
<summary>Hint</summary>

`readonly number[]` for scores. A `for...of` loop, or a length check plus a total, for the average. Spread for the copy. Omit `email` on at least one object literal so you feel the optional property.

</details>

<details>
<summary>Answer</summary>

```ts
type Student = {
  readonly id: string;
  name: string;
  email?: string;
  scores: readonly number[];
};

function averageScore(student: Student): number {
  if (student.scores.length === 0) {
    return 0;
  }
  let total = 0;
  for (const score of student.scores) {
    total += score;
  }
  return total / student.scores.length;
}

function withScore(student: Student, score: number): Student {
  return { ...student, scores: [...student.scores, score] };
}

const ada: Student = { id: "s-1", name: "Ada", scores: [80, 90] };
console.log(averageScore(ada));
console.log(withScore(ada, 100).scores.length);
console.log(ada.scores.length);
```

`email` is optional because the domain allows a student record that has no email yet. `null` would mean "we store an explicit empty." Either policy is coherent. Mixing them is not. This course's policy, from day 14, is to use absence (`?` / `undefined`) unless a real API sends `null`.

The last two logs are `3` and `2`. `withScore` did not grow the original array.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) is the chapter this practice is drawn from.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) for arrays and `readonly`.
- [TypeScript Deep Dive on freshness](https://basarat.gitbook.io/typescript/type-system/freshness) if an object literal in your solution is rejected for a property you thought was extra. It is probably a typo.
