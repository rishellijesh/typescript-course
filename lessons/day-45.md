---
day: 45
week: 7
title: Parameter properties
summary: A constructor parameter that also declares a field, and when the shortcut stops being readable.
minutes: 20
---

A constructor parameter marked `public`, `private`, `protected`, or `readonly` declares a field and assigns it from the argument. These two classes are the same shape.

```ts
class StudentLong {
  readonly id: string;
  name: string;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }
}

class Student extends StudentLong {}
```

That second class is a placeholder so the first example typechecks as a pair. The short form is:

```ts
class Student {
  constructor(
    readonly id: string,
    public name: string,
  ) {}
}

const ada = new Student("s-1", "Ada");
console.log(ada.name);
```

`readonly id: string` in the constructor parameter list creates a `readonly` field. `public` is optional in spirit and required in the syntax if you want a public field and you are not using `readonly` (which implies the field exists and is public unless you also say `private`). The empty constructor body is legal. The assignments happen before the body runs.

Use the short form when the constructor's only job is to store the arguments. As soon as the constructor checks a value, logs, or computes a field the parameter does not name, write the fields out. A long parameter-property list is harder to read than a normal constructor, because the field list and the argument list are the same line and there is nowhere to put a comment per field.

`readonly` on `id` is the day 18 promise, now on a class field. It is still erased. `#id` cannot be declared as a parameter property. If you want a hard private field, write it out.

> **From Java.** This is a compact constructor of the kind Java records give you, with less ceremony and less nominal typing. It is syntax sugar. Do not look for a language feature beyond "declare and assign."

> **From Python.** A dataclass generates roughly this constructor. A class with an explicit `__init__` is the long form. Choose the long form for the same reason: when the constructor does work.

## Exercise

Write a class `Note` using parameter properties: a `readonly id: string` and a public `body: string`. Add a method `preview(): string` that returns the first 20 characters of `body`, or the whole body if it is shorter. `slice` is the method.

<details>
<summary>Hint</summary>

`this.body.slice(0, 20)` is safe on a string. You do not need a length check for correctness. `slice` stops at the end.

</details>

<details>
<summary>Answer</summary>

```ts
class Note {
  constructor(
    readonly id: string,
    public body: string,
  ) {}

  preview(): string {
    return this.body.slice(0, 20);
  }
}

const note = new Note("n-1", "a short body");
console.log(note.preview());
console.log(note.id);
```

The constructor is empty because storing the arguments is the whole job. If `preview` later needs a separate cached string, that cached string should be a normal field, not another parameter. Parameter properties are for the arguments you were going to store unchanged.

</details>

## Sources

- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html) documents parameter properties.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) for `readonly`, which means the same thing on a class field as on an object type.
- [Learning TypeScript](https://www.learningtypescript.com/) presents the short constructor as sugar and spends more time on the fields themselves. That priority is right. The sugar is this one lesson.
