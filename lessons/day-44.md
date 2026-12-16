---
day: 44
week: 7
title: Visibility and private fields
summary: TypeScript's private keyword and JavaScript's # fields. One is erased. The other is real.
minutes: 25
---

`public`, `protected`, and `private` are TypeScript visibility modifiers. The default is `public`. They are erased. At runtime every field is public, and a JavaScript caller can still reach a `private` field. The checker stops TypeScript callers.

```ts
class GradeBook {
  private scores: number[] = [];

  add(score: number): void {
    if (score < 0 || score > 100) {
      throw new Error("score out of range");
    }
    this.scores.push(score);
  }

  average(): number {
    if (this.scores.length === 0) return 0;
    let total = 0;
    for (const score of this.scores) total += score;
    return total / this.scores.length;
  }
}

const book = new GradeBook();
book.add(80);
console.log(book.average());
```

`book.scores` is a type error. The invariant "scores are between 0 and 100" lives in `add`. Callers cannot push `200` without a cast or a JavaScript escape hatch. That is worth a class. A type alias cannot hide a field.

`protected` is visible to subclasses and not to other callers. Use it rarely. A subclass that needs protected access is often a sign you wanted a function that takes the data, not a hierarchy.

JavaScript private fields use `#` and are truly inaccessible from outside the class, including from JavaScript.

```ts
class SecretNote {
  #text: string;

  constructor(text: string) {
    this.#text = text;
  }

  preview(): string {
    return this.#text.slice(0, 12);
  }
}

const note = new SecretNote("a longer note");
console.log(note.preview());
```

Prefer `#` when the privacy is a real invariant and the class is the boundary. Prefer TypeScript `private` when you are marking "please do not use this" on a class that has to stay compatible with older tools. For new code in this course, `#` is the better default for hidden state. `private` is what you will read in older examples.

Neither modifier makes the class nominal by itself in every case, but a private member does make two classes with the same public shape incompatible with each other. Structural typing stops at private state. That is the nominal corner of the language. Lean on it for invariants, not for every data holder.

> **From Java.** `private` means what you think it means at compile time, and it does not mean that at runtime unless you used `#`. Java's bytecode also does not give you a hard security boundary against reflection. The spirit is the same: privacy is for invariants, not for secrets you must hide from a determined caller in the same process.

> **From Python.** A single underscore is convention. `__name` mangling is closer to `private`. `#` is stronger than both.

## Exercise

Rewrite `Counter` from day 43 so the value is a `#value` field. Keep `inc` and `read`. A caller who writes `counter.value` should get a type error. You do not need to include the error in the answer file. The working class is the answer.

<details>
<summary>Hint</summary>

`#value = 0` in the class body. Methods of the class may read `this.#value`. Nothing outside may.

</details>

<details>
<summary>Answer</summary>

```ts
class Counter {
  #value = 0;

  inc(): void {
    this.#value += 1;
  }

  read(): number {
    return this.#value;
  }
}

const counter = new Counter();
counter.inc();
console.log(counter.read());
```

`read` is the only way out. That is the point of hiding the field. If callers need to set an arbitrary value, add a method that checks it, as `GradeBook.add` checks the range. Do not make the field public to save a method.

</details>

## Sources

- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) covers `public`, `protected`, `private`, and ECMAScript private fields.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) discusses the gap between type-level privacy and runtime privacy.
- [Effective TypeScript](https://effectivetypescript.com/) prefers real JavaScript features over type-only ones when both exist. `#` is the real feature.
