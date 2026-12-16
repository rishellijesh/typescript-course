---
day: 41
week: 6
title: The satisfies operator
summary: Check that a value matches a type without widening the value to that type.
minutes: 25
---

An annotation on a constant checks the value and widens the variable to the annotation. `satisfies` checks the value and leaves the narrow type in place.

```ts
type Scores = Record<string, number>;

const scores = {
  Ada: 80,
  Grace: 95,
} satisfies Scores;

const ada = scores.Ada;
```

`Record<string, number>` is a utility you will meet properly in week 10. It means "string keys, number values." `satisfies Scores` checks that every value is a number and does not change `scores` into a wide index signature. `scores.Ada` stays a number you can autocomplete as the property `Ada`. If you had written `const scores: Scores = { Ada: 80, Grace: 95 }`, the checker would still accept the object, and `scores.Ada` would be a number only because of the index signature, while a typo `scores.Graec` would also be a number. The annotation throws away the specific keys. `satisfies` keeps them.

A wrong value is still an error:

```ts-error
type Scores = Record<string, number>;

const scores = {
  Ada: 80,
  Grace: "95",
} satisfies Scores;
```

Use `satisfies` for constant tables: routes, color names, test fixtures, the grade object from yesterday. Use an annotation when you want the variable's type to be the wide one, because you will assign other keys later. `let` plus an annotation is the mutable dictionary. `const` plus `satisfies` is the fixed table.

`satisfies` does not convert anything at runtime. It is erased, like an annotation. It is a checking position, not a cast. `as Scores` would silence a mismatch. `satisfies Scores` will not.

> **From Java.** There is no operator with this split. A variable's declared type is the type. TypeScript can remember a more specific type than the type you asked it to check against. `satisfies` is how you ask for the check without the widening.

> **From Python.** A cast (`cast(Scores, value)`) is `as`. It does not check. `satisfies` is the check you wanted the cast to be.

## Exercise

Build a `const` object `commands` whose keys are `"add"` and `"done"` and whose values are functions `(title: string) => string`. Check it against `Record<string, (title: string) => string>` with `satisfies`. Return a useful string from each function. Then read `commands.done` and call it. A typo in a key at the definition should be your job to notice. A wrong value type should be the checker's job.

<details>
<summary>Hint</summary>

Each function can return a template string. `satisfies` goes after the object, before the semicolon. Call `commands.done("lab")`.

</details>

<details>
<summary>Answer</summary>

```ts
const commands = {
  add: (title: string) => `added ${title}`,
  done: (title: string) => `finished ${title}`,
} satisfies Record<string, (title: string) => string>;

console.log(commands.done("lab"));
```

If `done` returned a number, `satisfies` would reject the object. If you annotated `commands` as the `Record` type instead, `commands.done` would still be callable, and so would `commands.missing`, because a `Record<string, ...>` allows every string key. Keeping the narrow keys is the reason to use `satisfies`.

</details>

## Sources

- [The TypeScript 4.9 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator) introduce `satisfies`. It is still the right tool in TypeScript 7.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) is the chapter on the object you are checking.
- [Effective TypeScript](https://effectivetypescript.com/) cares about preserving precise types. `satisfies` is the language feature that matches that advice for object literals.
