---
day: 15
week: 3
title: Object types and structural typing
summary: A type that names the shape of a value, and why a Java class name is not what TypeScript checks.
minutes: 30
---

An object type lists properties and the type of each one. The value needs those properties. It does not need a particular class, and it does not need a name that matches.

```ts
function greet(person: { name: string }): string {
  return `Hello, ${person.name}`;
}

console.log(greet({ name: "Ada" }));
```

`{ name: string }` is the parameter's type. The argument is a fresh object with a `name` property. There is no class. This is structural typing: the checker compares shapes. If the shape fits, the value is allowed.

```ts
type Student = { name: string; score: number };

function passed(student: { score: number }): boolean {
  return student.score >= 60;
}

const ada: Student = { name: "Ada", score: 80 };
console.log(passed(ada));
```

`Student` has two fields. `passed` asks only for `score`. `ada` is allowed, because a `Student` has a numeric `score`. Extra properties are fine when the value is already typed as something else and then passed. (A fresh object literal written directly in the call is stricter. That is day 17.)

`type Student = ...` is a type alias. Day 36 is the full lesson. Using one today is fine. The alias is erased. At runtime there is no `Student`.

> **From Java.** This is the big jump. Java checks names. A `Student` is not a `Person` unless `Student` extends `Person` or you wrote a conversion. TypeScript checks properties. Two types with the same fields are interchangeable even if they were declared far apart and never mentioned each other. Classes still exist, in week 7, and they do not bring nominal typing back for ordinary data.

> **From Python.** Dataclasses and dicts already feel structural if you have used `Protocol`. TypeScript's default is that protocol style. You do not opt into it.

Property access uses a dot. `ada.name` is a `string`. A missing property is a type error. A typo is a type error. That is the everyday payoff of writing the shape down.

```ts-error
type Student = { name: string; score: number };
const ada: Student = { name: "Ada", score: 80 };
console.log(ada.grade);
```

## Exercise

Write a type `Book` with `title: string` and `pages: number`. Write `isLong` that accepts any value with a numeric `pages` property and returns whether `pages` is at least 300. Pass a `Book` to it.

<details>
<summary>Hint</summary>

The parameter type of `isLong` can be `{ pages: number }` even though the argument's type is `Book`. Structural typing is what makes that legal.

</details>

<details>
<summary>Answer</summary>

```ts
type Book = { title: string; pages: number };

function isLong(value: { pages: number }): boolean {
  return value.pages >= 300;
}

const notes: Book = { title: "Notes", pages: 320 };
console.log(isLong(notes));
```

A second type `{ pages: number; author: string }` would also be accepted. The function promised to look at `pages` and nothing else.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) is the handbook chapter for this week.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) introduces structural typing as the default, not as an advanced feature.
- Dan Vanderkam's [Effective TypeScript](https://effectivetypescript.com/) and Boris Cherny's [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) both treat the Java-to-structural shift as something you have to learn on purpose. This lesson is that shift, in miniature.
