---
day: 71
week: 11
title: keyof and typeof
summary: Ask a type for its keys, and ask a value for the type the checker already inferred.
minutes: 25
---

`keyof` operates on a type. `typeof`, in type position, operates on a value. They are different from the JavaScript `typeof` you use in an `if`.

```ts
type Student = { id: string; name: string; score: number };
type StudentKey = keyof Student;

const ada = { id: "s-1", name: "Ada", score: 80 };
type Ada = typeof ada;
type AdaKey = keyof typeof ada;

const key: AdaKey = "name";
console.log(ada[key]);
```

`StudentKey` is `"id" | "name" | "score"`. `typeof ada` is the inferred type of that object, including literal types if the checker kept them. `keyof typeof ada` is the keys of that inferred type. You use `typeof` when the value is the source of truth, such as a constant object, and you do not want a second hand-written type.

JavaScript `typeof ada` in an expression is the string `"object"`. TypeScript `typeof ada` in a type position is the type. The keyword is the same and the grammar is different. A type position is the right-hand side of a colon, the inside of `keyof`, the argument of a utility such as `ReturnType<typeof letter>`, or a generic argument.

```ts
const grades = { pass: 60, honors: 90 } as const;
type GradeName = keyof typeof grades;
type GradeValue = (typeof grades)[GradeName];

const name: GradeName = "pass";
console.log(grades[name]);
```

Parentheses matter: `typeof grades[GradeName]` would be parsed as `(typeof grades)[GradeName]` only with the parentheses in the form above. `(typeof grades)[GradeName]` is the union of the property types. With `as const`, the values are the literals `60 | 90`. Without `as const`, they widen to `number`.

This is how day 40's hand-written union can be derived from the object, so the keys and the type cannot drift. Week 11's remaining days are more ways to build types from types. `keyof` and `typeof` are the two questions: what are the keys, and what is the type of this value.

> **From Java.** There is no `keyof`. The class's fields are not a type-level union you can index with. Reflection is runtime and unchecked. `typeof` in Java is not this operator. Do not translate it as `instanceof`.

> **From Python.** `type(x)` at runtime is JavaScript `typeof`'s distant cousin and is not TypeScript's `typeof`. A `TypedDict`'s keys are closer to `keyof`. The type-position `typeof` is a TypeScript-only query.

## Exercise

Define `const commands = { add: "add a task", done: "finish a task" } as const`. Define `type Command = keyof typeof commands`. Write `help(command: Command): string` that returns `commands[command]`. Call `help("add")`.

<details>
<summary>Hint</summary>

The return type can be inferred. `commands[command]` is safe because `command` is `keyof typeof commands`.

</details>

<details>
<summary>Answer</summary>

```ts
const commands = { add: "add a task", done: "finish a task" } as const;
type Command = keyof typeof commands;

function help(command: Command): string {
  return commands[command];
}

console.log(help("add"));
```

`help("remove")` is a type error. The allowed names live in the object. `Command` is derived. If you add `list` to the object, `Command` includes it and this function still typechecks. That is the opposite of a hand-written union, which would have stayed stale.

</details>

## Sources

- [`keyof`](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html) is the handbook page.
- [`typeof` types](https://www.typescriptlang.org/docs/handbook/2/typeof-types.html) explains type-position `typeof` and the parentheses.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) covers both operators as the start of "types from values," which is the theme of this week.
