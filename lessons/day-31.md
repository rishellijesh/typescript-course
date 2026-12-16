---
day: 31
week: 5
title: Discriminated unions
summary: A union of objects that share a literal field, so the checker can tell the cases apart.
minutes: 30
---

A union of objects is hard to narrow if the objects do not share a field that says which one you have. Give them a common property with a different literal in each case. That property is the discriminant.

```ts
type Assignment =
  | { kind: "essay"; title: string; words: number }
  | { kind: "quiz"; title: string; questions: number };

function summary(assignment: Assignment): string {
  if (assignment.kind === "essay") {
    return `${assignment.title}: ${assignment.words} words`;
  }
  return `${assignment.title}: ${assignment.questions} questions`;
}

console.log(summary({ kind: "quiz", title: "week 5", questions: 4 }));
```

Inside `kind === "essay"`, the checker has dropped the quiz variant. `words` is allowed. `questions` is not. In the other branch only the quiz remains, because a two-member union minus one member is the other member. You did not write a cast. The literal test did the work.

This is the pattern to use for results (`{ ok: true, value } | { ok: false, error }`), for UI states, for messages, and for anything a Java programmer would model as a sealed hierarchy. The discriminant should be a required literal, not an optional string. `kind: string` does not discriminate. `kind: "essay"` does.

Name the field something boring and consistent: `kind`, `type`, or `status`. Do not use a different field name in each variant. The checker is matching one property across the union.

Adding a third variant without updating `summary` is a type error only if the function's return is no longer guaranteed. If the last branch silently treats "everything else" as a quiz, a new variant will be mishandled and might still typecheck. Day 35 shows how to make that a hard error. Today, structure the data so a `kind` test is possible.

> **From Java.** A sealed interface with two records, and a `switch` on the type, is the same design. TypeScript's version is the objects themselves plus a string tag. There is no `instanceof` required, and no class required.

> **From Python.** A dataclass per case, plus a `Literal` tag, plus `Union`, is the same design. `typing.Literal` is doing the discriminant's job.

## Exercise

Add a third variant `{ kind: "project"; title: string; hours: number }` to `Assignment`. Update `summary` so each kind reads its own field. Do not read `hours` in the essay branch. The checker should reject that if you try.

<details>
<summary>Hint</summary>

Three branches. `if / else if / else` works. In the final `else`, only one variant should remain if the first two tests were on `kind`.

</details>

<details>
<summary>Answer</summary>

```ts
type Assignment =
  | { kind: "essay"; title: string; words: number }
  | { kind: "quiz"; title: string; questions: number }
  | { kind: "project"; title: string; hours: number };

function summary(assignment: Assignment): string {
  if (assignment.kind === "essay") {
    return `${assignment.title}: ${assignment.words} words`;
  }
  if (assignment.kind === "quiz") {
    return `${assignment.title}: ${assignment.questions} questions`;
  }
  return `${assignment.title}: ${assignment.hours} hours`;
}

console.log(summary({ kind: "project", title: "site", hours: 5 }));
```

In the last branch, `assignment.hours` is legal and `assignment.words` is not. The discriminant is why. A union of `{ words: number } | { questions: number } | { hours: number }` without `kind` would not let you tell the cases apart, because a value could structurally match more than one shape once optional fields enter. The tag keeps them distinct.

</details>

## Sources

- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) shows discriminated unions.
- [Discriminated unions](https://basarat.gitbook.io/typescript/type-system/discriminated-unions) in TypeScript Deep Dive is the chapter that made this pattern famous. The assignment example is this course's, not that chapter's.
- [Learning TypeScript](https://www.learningtypescript.com/) builds unions toward this pattern. It is the one to reach for before you invent a class hierarchy.
