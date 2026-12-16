---
day: 25
week: 4
title: Arrow functions and this
summary: this is a JavaScript calling convention, not a parameter you can see, and arrows do not have their own.
minutes: 25
---

`this` is JavaScript. Its value depends on how a function is called, not on where it was written. TypeScript can check it, but only if you tell the checker what you expect.

A function declaration used as a method gets `this` from the receiver:

```ts
const counter = {
  value: 0,
  inc(this: { value: number }): void {
    this.value += 1;
  },
};

counter.inc();
console.log(counter.value);
```

The `this: { value: number }` parameter is a TypeScript annotation. It is erased. It is not a real argument. Callers do not pass it. It types the receiver. If you call `counter.inc` through a bare function reference, the checker can complain, because that call would set `this` to the wrong thing.

An arrow function does not have its own `this`. It captures `this` from the surrounding scope, the way it captures any other name. That is why arrows are the right callback inside a method, and the wrong tool when you wanted a method that receives a receiver.

```ts
const counter = {
  value: 0,
  inc() {
    const bump = () => {
      this.value += 1;
    };
    bump();
  },
};

counter.inc();
console.log(counter.value);
```

Inside `inc`, `this` is the counter. The arrow `bump` uses that same `this`. A `function` expression in that position would have its own `this`, and `this.value` would be a runtime bug. The checker reports an implicit `any` `this` under `strict` when it cannot find a type. That error is a gift. Do not silence it with `any`.

You will not need clever `this` for the rest of the course. The practical rules:

- Prefer standalone functions when there is no receiver.
- Use a method syntax (`inc()`) when the function is part of an object and uses that object's fields.
- Use an arrow for a callback that should close over the surrounding `this` or over local variables.
- If a lesson or a library asks you to bind `this`, stop and reread the call site. Most of those designs have a simpler function hiding in them.

> **From Java.** `this` is always the object the method belongs to. JavaScript does not keep that promise unless the call looks like a method call. The annotation is how TypeScript gets a piece of the Java guarantee back.

> **From Python.** `self` is an ordinary parameter. JavaScript's `this` is the awkward version of `self`: it is filled in by the call, and it can be lost. Arrows are the functions that do not participate.

## Exercise

The following object is supposed to copy its `title` into `saved` when `save` runs. The callback is a `function` expression, and the file should fail under `strict` or misbehave if forced. Replace the callback with an arrow so `this.title` refers to the object. Do not use `any`.

```ts-error
const note = {
  title: "draft",
  saved: "",
  save() {
    const write = function (): void {
      this.saved = this.title;
    };
    write();
  },
};
```

<details>
<summary>Hint</summary>

An arrow written inside `save` captures `save`'s `this`. A `function` expression does not. You do not need a `this` parameter on the arrow.

</details>

<details>
<summary>Answer</summary>

```ts
const note = {
  title: "draft",
  saved: "",
  save() {
    const write = (): void => {
      this.saved = this.title;
    };
    write();
  },
};

note.save();
console.log(note.saved);
```

`note.saved` is `"draft"`. The arrow is the whole fix. A `this` parameter on `save` is optional here because the method is on the object and the checker can see the receiver. The `function` expression had no receiver at all.

</details>

## Sources

- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) has a section on `this` and on the fake `this` parameter.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) shows methods on object types.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/) discusses `this` as a JavaScript calling rule that the type system can only partly see. The rules at the end of this lesson are the part worth keeping.
