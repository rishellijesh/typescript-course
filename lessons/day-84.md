---
day: 84
week: 12
title: Debugging a type error
summary: Shrink the file, name the two types, and check the assumption that is not in the file.
minutes: 25
---

Day 7 taught you to read a diagnostic. This is the procedure when the diagnostic is long or absurd.

1. Copy the error code and the sentence. `TS2322` with "type A is not assignable to type B" means you are holding A and the slot wants B. Find both types in the file before you edit.
2. If either type is a utility, a generic, or a library type, hover it or make a temporary `type Debug = ...` so you can see the expanded form. A name like `Partial<Omit<Task, "id">>` is short. The expanded form may be where the optional `id` you thought you removed still is, or is not.
3. Delete code until the error remains and the file fits on one screen. The small file is the bug. The large file was context.
4. Check runtime assumptions the checker cannot see: a JSON value typed as a specific interface without a predicate, a `response.json()` left as `any`, a `!` on an empty array, a `typeof null` that is `"object"`.
5. Fix the types or the code so the sentence becomes false. Silencing the sentence with `any` or `as` is not a fix. It is how the next error gets worse.

A temporary probe you can commit and then delete:

```ts
type Task = { id: string; title: string; done: boolean };
type Patch = Partial<Omit<Task, "id">>;
type Expect<T extends true> = T;
type PatchKeys = keyof Patch;
type Same = Expect<PatchKeys extends "title" | "done" ? true : false>;

const probe: Same = true;
console.log(probe);
```

`Expect` fails if the condition is not `true`. Here the condition asks "does `Patch` extend a type that has an optional id?" The answer should be no, so the conditional yields `true`. This is a type-level test. It is optional. A sentence you can say out loud is usually enough. The probe is for the times you do not believe your own sentence.

When the error is in `node_modules`, do not edit `node_modules`. Your import, your `tsconfig` `types` list, or a version mismatch is the usual cause. `skipLibCheck` hides conflicts inside declaration files and does not hide an error in your call.

If you are stuck for more than a short while, write the smallest file that errors and ask a person or a search box about that file, with the TypeScript version in the question. TypeScript 7 diagnostics are the ones you have. A TypeScript 4 answer may tell you to enable `strict`. Yours is already on.

## Exercise

Produce `TS2322` on purpose by assigning `{ title: "lab" }` to a `Task` that requires `id` and `done`. Read the sentence and name the missing properties. Then fix the object. The broken version can stay in a comment. The compiling version is the file.

<details>
<summary>Hint</summary>

The error names the missing properties. Add `id` and `done`. Do not use `as Task`.

</details>

<details>
<summary>Answer</summary>

```ts
type Task = { id: string; title: string; done: boolean };

const task: Task = { id: "t-1", title: "lab", done: false };
console.log(task.title);
```

The broken object `{ title: "lab" }` is missing `id` and `done`. The diagnostic says so, sometimes one property at a time. Add both. The type did not need to change. The value did. That is the common case, and it is why shrinking the example works: the missing fields are easier to see when they are not buried under a component and a fetch.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) for the assignability errors you are reading.
- [TSConfig](https://www.typescriptlang.org/tsconfig/) if the error is "cannot find name" and the missing name is a global from `@types`. Day 55 is the `types` array.
- [Effective TypeScript](https://effectivetypescript.com/) on not papering over errors. The five-step list is this course's procedure for that advice.
