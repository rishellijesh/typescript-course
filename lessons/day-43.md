---
day: 43
week: 7
title: Class fields and constructors
summary: A class is a JavaScript value that builds objects. The types sit on the fields and the constructor parameters.
minutes: 25
---

Classes are JavaScript. TypeScript adds annotations and checks. A class declares fields, and the constructor assigns them.

```ts
class Student {
  id: string;
  name: string;
  score: number;

  constructor(id: string, name: string, score: number) {
    this.id = id;
    this.name = name;
    this.score = score;
  }
}

const ada = new Student("s-1", "Ada", 80);
console.log(ada.name);
```

With `strict`, every field must be assigned in the constructor or given a default. That is `strictPropertyInitialization`. Forgetting `this.score = score` is a compile error, not a later `undefined` surprise. The field's type does not include `undefined` unless you say so.

The instance type of `new Student(...)` is `Student`. The class value `Student` is the constructor. You can name the instance type in a parameter: `function label(student: Student): string`. A plain object `{ id, name, score }` is still assignable to that parameter if the class has no private members, because checking is structural. Privacy, tomorrow, is what breaks that. Until a class has private state, it is a fancy way to build an object of a given shape.

Methods go on the class body. A method's `this` is the instance when you call `ada.rename("Ada Lovelace")`.

```ts
class Student {
  name: string;

  constructor(name: string) {
    this.name = name;
  }

  rename(name: string): void {
    this.name = name;
  }
}

const ada = new Student("Ada");
ada.rename("Ada Lovelace");
console.log(ada.name);
```

Prefer a function that returns a new object when the data is a value you do not want to mutate, as in the task list. Use a class when you have identity, invariants, or behavior that must stay next to the data. A student record with three fields does not need a class. A grade book that refuses a negative score in one place might.

> **From Java.** The shape is familiar, and the field annotations are required in a way Java's field declarations already were. There is no `new` ambiguity. There is also no nominal typing until privacy or branding. Do not assume two classes with the same fields are incompatible. They are compatible.

> **From Python.** `__init__` is the constructor. Annotations on fields are the same idea as the class body above. There is no `self` parameter. `this` is implicit, and day 25's warning still applies if you pull a method off the instance and call it later (`const rename = ada.rename` loses `this` unless you bind it). Call methods as methods.

## Exercise

Write a class `Counter` with a `value` field that starts at `0` without a constructor parameter. Add `inc(): void` that adds one, and `read(): number`. Construct one, call `inc` twice, and log `read()`.

<details>
<summary>Hint</summary>

A field can have an initializer: `value = 0`. Then you may omit the constructor entirely.

</details>

<details>
<summary>Answer</summary>

```ts
class Counter {
  value = 0;

  inc(): void {
    this.value += 1;
  }

  read(): number {
    return this.value;
  }
}

const counter = new Counter();
counter.inc();
counter.inc();
console.log(counter.read());
```

The initializer `value = 0` satisfies `strictPropertyInitialization`. `read` returns a number so callers are not tempted to reach into the field. They still can, because `value` is public. Tomorrow makes it private if the field is an invariant rather than data.

</details>

## Sources

- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) is the handbook chapter for this week.
- [`strictPropertyInitialization`](https://www.typescriptlang.org/tsconfig/#strictPropertyInitialization) is the flag inside `strict` that forces the constructor assignments.
- [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) treats classes as one tool among unions and functions, not as the default. The "does this need a class" note in this lesson is that stance.
