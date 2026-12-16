---
day: 47
week: 7
title: Inheritance, and when to stop
summary: extends shares code. It also couples the child to the parent's constructor and invariants. Prefer a function until sharing is real.
minutes: 25
---

A class may extend one other class. The child inherits methods and must call `super` in its constructor if the parent has a constructor that takes arguments.

```ts
class Counter {
  protected value = 0;

  inc(): void {
    this.value += 1;
  }

  read(): number {
    return this.value;
  }
}

class StepCounter extends Counter {
  constructor(private readonly step: number) {
    super();
  }

  inc(): void {
    this.value += this.step;
  }
}

const counter = new StepCounter(5);
counter.inc();
console.log(counter.read());
```

`protected` lets the child read `value` and keeps it off external callers. `inc` in the child overrides the parent method. Marking the override with `override` is optional in our config and required if you turn `noImplicitOverride` on. `tsc --init` does not enable that flag. Writing `override` anyway is a good habit: if the parent renames `inc`, the child fails to compile instead of adding a new method that never runs.

```ts
class Counter {
  protected value = 0;

  inc(): void {
    this.value += 1;
  }
}

class StepCounterChecked extends Counter {
  constructor(private readonly step: number) {
    super();
  }

  override inc(): void {
    this.value += this.step;
  }
}

const checked = new StepCounterChecked(2);
checked.inc();
```

Inheritance is the wrong tool when the child is a different concept that happens to share a helper. A `Quiz` and an `Essay` that both need an average should call a function `average(values: readonly number[]): number`. They should not extend a `Scorer` base class whose only method is `average`. The function is easier to test and does not force a constructor relationship.

Inheritance fits a true specialization: a `StepCounter` is a `Counter` with a different step. If you cannot say "is a" without wincing, do not extend.

Deep trees (three or more levels) are a design smell in a course project and in most application code. Stop at one extension. If you need a third behavior, you are probably mixing cases that a discriminated union would model more honestly.

> **From Java.** You already know `extends` and `super`. The extra caution is that TypeScript makes the alternative (a function, a union) cheap. Java programs sometimes inherit because the language made inheritance the easy composition tool. Here it is not the easy tool. Functions are.

> **From Python.** Multiple inheritance exists and is a further reason people get lost. TypeScript allows one parent class. Mixins exist and are not in this course. You do not need them.

## Exercise

Write `average(values: readonly number[]): number` as a function. Write two classes, `Quiz` and `Essay`, that do not extend anything. Each stores `readonly number[]` (questions or draft scores) and has `score(): number` that calls `average`. Empty input returns `0` from `average`.

<details>
<summary>Hint</summary>

The function is the one from earlier weeks. Each class holds the array in a parameter property or a `#` field and delegates.

</details>

<details>
<summary>Answer</summary>

```ts
function average(values: readonly number[]): number {
  if (values.length === 0) return 0;
  let total = 0;
  for (const value of values) total += value;
  return total / values.length;
}

class Quiz {
  constructor(private readonly points: readonly number[]) {}

  score(): number {
    return average(this.points);
  }
}

class Essay {
  constructor(private readonly draftScores: readonly number[]) {}

  score(): number {
    return average(this.draftScores);
  }
}

console.log(new Quiz([80, 100]).score());
console.log(new Essay([]).score());
```

No base class. If a third kind of work appears, it calls `average` too. If the kinds need different fields, a union describes the data and the classes may not be needed at all. Inheritance was not the missing piece.

</details>

## Sources

- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) covers `extends`, `super`, and overriding.
- [`noImplicitOverride`](https://www.typescriptlang.org/tsconfig/#noImplicitOverride) is the flag that forces the `override` keyword.
- [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) and [Effective TypeScript](https://effectivetypescript.com/) both prefer composition. The shared `average` function is composition.
