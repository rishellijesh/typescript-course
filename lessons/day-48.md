---
day: 48
week: 7
title: Getters, setters, and static
summary: A field that looks like a property and runs code, and a member that lives on the class rather than the instance.
minutes: 25
---

A getter is a method you call by reading a property. A setter is a method you call by assigning. Both are JavaScript.

```ts
class Temperature {
  #celsius: number;

  constructor(celsius: number) {
    this.#celsius = celsius;
  }

  get celsius(): number {
    return this.#celsius;
  }

  set celsius(value: number) {
    if (Number.isNaN(value)) throw new Error("not a temperature");
    this.#celsius = value;
  }
}

const room = new Temperature(20);
room.celsius = 21;
console.log(room.celsius);
```

Use a getter when the value is derived or when you need a place to check a write. Do not use a getter for a slow or surprising operation. Callers expect a property read to be cheap and free of surprises. `average()` as a method is more honest than `get average()` if it loops over a long list. The parentheses tell the caller that work happens.

A static member belongs to the constructor, not to each instance.

```ts
class StudentId {
  static next = 1;

  static create(): string {
    const id = `s-${StudentId.next}`;
    StudentId.next += 1;
    return id;
  }
}

console.log(StudentId.create());
console.log(StudentId.create());
```

`StudentId.create` does not need an instance. Static state is process-wide. Two tests that both call `create` will share `next` and affect each other. That is sometimes what you want for ids and often what you do not want for anything else. A function `createId(state: { next: number }): string` that returns the id and the next state is easier to test. Static is appropriate for constants (`static readonly passing = 60`) and for factories you are sure should be global.

Do not put configuration in static fields because it looks like a global. Pass configuration to the constructor.

> **From Java.** Getters and setters are familiar, and the JavaBean habit of wrapping every field is not worth copying. Add a setter when there is a rule. Otherwise a `readonly` field or a public field is clearer. Static methods are familiar. The testing hazard is the same.

> **From Python.** `@property` is the getter. `@name.setter` is the setter. `@staticmethod` is `static`. The advice is the same: a property that hides a network call will be misused.

## Exercise

Write a class `Score` that stores a number in `#value`. The getter `value` returns it. The setter rejects numbers outside `0` through `100` by throwing. A static `passing` of `60` supports a method `passed(): boolean` that compares against `Score.passing`.

<details>
<summary>Hint</summary>

Throw in the setter, not in the getter. `passed` reads `this.value`, which goes through the getter, or reads `this.#value`. Either is fine inside the class.

</details>

<details>
<summary>Answer</summary>

```ts
class Score {
  static readonly passing = 60;
  #value: number;

  constructor(value: number) {
    this.#value = 0;
    this.value = value;
  }

  get value(): number {
    return this.#value;
  }

  set value(value: number) {
    if (value < 0 || value > 100 || Number.isNaN(value)) {
      throw new Error("score out of range");
    }
    this.#value = value;
  }

  passed(): boolean {
    return this.value >= Score.passing;
  }
}

const score = new Score(80);
console.log(score.passed());
console.log(Score.passing);
```

The constructor assigns through the setter so the range check applies to the initial value too. Assigning `#value` directly in the constructor would skip the check. One path for the invariant is the point of the setter.

</details>

## Sources

- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) covers accessors and static members.
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) shows classes briefly. Accessors are ordinary JavaScript once the types are in place.
- [Learning TypeScript](https://www.learningtypescript.com/) discusses getters as part of class syntax. The "do not hide slow work" rule is this course's addition.
