---
day: 38
week: 6
title: Interfaces and aliases, how to choose
summary: They overlap on object shapes. The differences that matter are unions, merging, and what you want readers to expect.
minutes: 25
---

For a plain object, `type` and `interface` both work.

```ts
type StudentAlias = { name: string; score: number };
interface StudentInterface {
  name: string;
  score: number;
}

function scoreOf(student: StudentAlias | StudentInterface): number {
  return student.score;
}

console.log(scoreOf({ name: "Ada", score: 80 }));
```

The union in the parameter is legal because both names refer to object types with a `score`. The checker does not care which keyword produced them.

Choose by the kind of type, then by consistency:

- A union, a tuple, a primitive name, a function type, or a conditional (week 11) is a `type` alias. An interface cannot express those.
- An object that will be implemented by a class can be an `interface`. `implements` supports both, and interfaces are the traditional spelling. Week 7 uses interfaces for that.
- An object that is data, not a class contract, can be either. Pick one style in a project and keep it. This course uses `type` for unions and for small data, and `interface` when the name is a contract a class or a public API will implement.

Declaration merging is the sharp edge. Two interfaces with the same name combine. Two type aliases with the same name are an error. For application code, the error is the behavior you want. A duplicate name should be a mistake, not a silent addition of fields.

```ts-error
type Student = { name: string };
type Student = { score: number };
```

Interfaces participate in merging so that library authors can extend types such as `Window` or a framework's request object. You are not writing that library this month. Do not merge your own `Task` interface to add a field. Edit the original declaration, where a reader will look.

Neither keyword makes a runtime value. Neither is nominal. The choice will not fix a design that should have been a union. If you are stuck between them, you are often stuck on the wrong question. Ask whether the value is an object with known fields or a union of cases. Days 31 and 36 already answered that.

> **From Java.** `interface` is the word you know. In TypeScript it is not the only way to type a parameter, and it is not a class. A `type` alias of an object is not "less official."

> **From Python.** `TypedDict` versus `Protocol` is a similar split: one is a data shape, one is a behavioral contract. The mapping is imperfect, and it is close enough to choose.

## Exercise

You are typing a function `summarize` that accepts either an essay `{ kind: "essay"; words: number }` or a quiz `{ kind: "quiz"; questions: number }`. Decide between one interface, two interfaces, or a type alias, and write the function so it returns the words or the questions. Explain the choice in a sentence above the code, as a comment.

<details>
<summary>Hint</summary>

The value is a union of two shapes with a discriminant. Interfaces do not name that union by themselves. A type alias of a union can. Each arm can still be an interface if you want names for the arms.

</details>

<details>
<summary>Answer</summary>

```ts
interface Essay {
  kind: "essay";
  words: number;
}

interface Quiz {
  kind: "quiz";
  questions: number;
}

type Assignment = Essay | Quiz;

function summarize(assignment: Assignment): number {
  if (assignment.kind === "essay") return assignment.words;
  return assignment.questions;
}

console.log(summarize({ kind: "quiz", questions: 5 }));
```

The union has to be a type alias. The arms can be interfaces because each arm is an object contract. Naming the arms is optional. An inline union alias would have been just as honest. Two interfaces without the alias would not give `summarize` a single parameter type.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) compares interfaces and type aliases.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) discusses declaration merging, which is the interface behavior this lesson tells you not to use by accident.
- [Effective TypeScript](https://effectivetypescript.com/) has a practical preference between the two. This lesson's rule (alias for unions, interface for class contracts, do not merge your own names) is the version for a first project.
