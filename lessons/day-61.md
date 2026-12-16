---
day: 61
week: 9
title: Generic classes
summary: A class with a type parameter, inferred from the constructor when you let it be.
minutes: 25
---

A class can take a type parameter. The fields and methods share it.

```ts
class Box<T> {
  constructor(private value: T) {}

  get(): T {
    return this.value;
  }

  set(value: T): void {
    this.value = value;
  }
}

const count = new Box(3);
count.set(4);
console.log(count.get());
```

`new Box(3)` infers `T` as `number` from the argument. `count.set("nope")` is an error. `new Box<string>("notes")` is the explicit form. Use inference when the constructor argument is the payload.

The parameter is still erased. `Box` is one JavaScript class. `get` returns `this.value`. It does not consult `T` at runtime. A `set` that receives the wrong type is stopped before runtime only for TypeScript callers. A JavaScript caller can still pass anything. The class is not a runtime validator. If the payload crosses a trust boundary, check it with a predicate before `new Box`.

Do not add a type parameter the class does not use. `class Box<T, U>` with `U` unused is noise, and under stricter lint rules it is an error. One parameter per real variation.

A generic class is a poor place to hide a collection's mutation rules if a function would do. `class List<T>` that only wraps an array is the array, with extra steps. `Box<T>` is justified when constructing the box is an event you want a type for: a lazy value, a form field, a cache entry. Otherwise `type Box<T> = { value: T }` from yesterday is less machinery.

> **From Java.** `class Box<T>` is familiar, including erasure. Java infers constructor type arguments in recent versions. TypeScript has done that for a long time. You do not need a diamond operator. `new Box(3)` is enough.

> **From Python.** A generic class in the typing sense does not change the runtime class. One `Box` serves every payload. The same is true here.

## Exercise

Write `class Stack<T>` with a private array, `push(value: T): void`, and `pop(): T | undefined`. Push two strings, pop one, and log it. Popping an empty stack returns `undefined` rather than throwing.

<details>
<summary>Hint</summary>

`#items: T[] = []`. `pop` can delegate to `this.#items.pop()`, which is already `T | undefined`.

</details>

<details>
<summary>Answer</summary>

```ts
class Stack<T> {
  #items: T[] = [];

  push(value: T): void {
    this.#items.push(value);
  }

  pop(): T | undefined {
    return this.#items.pop();
  }
}

const titles = new Stack<string>();
titles.push("draft");
titles.push("notes");
console.log(titles.pop());
```

`new Stack<string>()` is explicit because the first `push` is not available at construction, so there is nothing to infer from. You could also write `new Stack<string>()` as the annotation on the variable and `new Stack()`, but the explicit constructor argument is clearer. An empty stack has to be told its element type. That is the same empty-array problem from week 2.

</details>

## Sources

- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) shows generic classes.
- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) for the private field the stack uses.
- [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) discusses generic classes as containers. The warning against wrapping an array for no reason is this course's filter on that chapter.
