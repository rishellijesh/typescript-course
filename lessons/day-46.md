---
day: 46
week: 7
title: implements
summary: A class can promise to match an interface. The promise is structural, and the interface is still erased.
minutes: 25
---

`implements` checks that a class has at least the members of an interface. It does not change the runtime, and it does not make the class the only type that satisfies the interface.

```ts
interface Graded {
  score(): number;
}

class Quiz implements Graded {
  constructor(private readonly points: readonly number[]) {}

  score(): number {
    if (this.points.length === 0) return 0;
    let total = 0;
    for (const point of this.points) total += point;
    return total / this.points.length;
  }
}

function report(graded: Graded): string {
  return `score ${graded.score()}`;
}

console.log(report(new Quiz([80, 100])));
```

`Quiz` must have `score(): number`. If you rename the method, the class fails to compile. That is the value of `implements`: the error is on the class, not on a distant caller. `report` accepts any `Graded`, including an object literal `{ score: () => 10 }` that is not a `Quiz`. The interface is a shape. The class is one producer of that shape.

`implements` is not inheritance. The class does not receive code from the interface. Interfaces have no code. If you expected shared behavior, write a function that takes the interface, or write a base class. Tomorrow is about how little you want the base class.

A class may implement several interfaces: `class Quiz implements Graded, Named`. It must satisfy all of them. Conflicting method types are errors.

Do not create an interface that is only implemented by one class and used nowhere else, unless you are about to have a second implementation or a fake in a test. The class's own name is already a type. An interface earns its place when callers should depend on the shape and not on the class.

> **From Java.** `implements` looks the same and means less. It does not create a nominal relationship that excludes other classes. It is a compile-time check that the shape is present. Java's interface can also be a nominal gate. If you need a gate, a private field on the class is stronger than `implements`.

> **From Python.** `Protocol` plus a class that happens to match is structural typing without the `implements` keyword. TypeScript gives you the keyword as a check, and still accepts other values.

## Exercise

Write an interface `Resettable` with `reset(): void`. Write a class `Counter` that implements it, hides its count in a `#value` field, and has `inc(): void` and `read(): number`. `reset` sets the count back to `0`. Pass the counter to a function that takes `Resettable` and calls `reset`.

<details>
<summary>Hint</summary>

The function should not call `inc`. It only knows `reset`. After the call, `read` on the original variable shows `0`.

</details>

<details>
<summary>Answer</summary>

```ts
interface Resettable {
  reset(): void;
}

class Counter implements Resettable {
  #value = 0;

  inc(): void {
    this.#value += 1;
  }

  read(): number {
    return this.#value;
  }

  reset(): void {
    this.#value = 0;
  }
}

function wipe(value: Resettable): void {
  value.reset();
}

const counter = new Counter();
counter.inc();
wipe(counter);
console.log(counter.read());
```

`wipe` cannot call `read`, because `Resettable` does not have it. The class keeps methods the interface does not mention. Callers who need those methods should take `Counter`, or the interface should grow. Growing the interface is a design change. Do it in the interface declaration, not with a cast inside `wipe`.

</details>

## Sources

- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) documents `implements`.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) is the interface side of the same feature.
- [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) talks about depending on shapes rather than on concrete classes. `Resettable` is that idea at a small scale.
