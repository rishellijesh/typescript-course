---
day: 17
week: 3
title: Excess property checks
summary: Why a fresh object literal is checked more strictly than a value you already stored in a variable.
minutes: 25
---

Structural typing says extra properties are allowed. Then you pass a fresh object with a typo, and TypeScript reports the extra property. Both statements are true. They apply in different places.

```ts
type Student = { name: string };

const extra = { name: "Ada", nickname: "A" };
const student: Student = extra;
```

`extra` is a separate variable. Assigning it to `Student` is allowed. The nickname is still there at runtime. The type `Student` has merely stopped mentioning it.

```ts-error
type Student = { name: string };
const student: Student = { name: "Ada", nickname: "A" };
```

The object is written directly where a `Student` is required. The checker treats that literal as "you are trying to make a `Student`." A property that `Student` does not have is probably a typo. This is the excess property check. Basarat Ali Syed's notes call the underlying idea freshness: a freshly written object is checked more strictly than one that has already been bound to a name.

The check is a help, not a new kind of typing. It exists because typos in object literals are common (`emial`, `socre`) and structural typing would otherwise swallow them. It does not remove the extra property from values that passed through a variable. Do not "fix" a real excess-property error by assigning the object to an untyped temporary first. That silences the typo detector. Rename the property, or widen the type if the property is real.

A related case is a function argument:

```ts-error
function greet(person: { name: string }): string {
  return person.name;
}

greet({ name: "Ada", age: 20 });
```

Same rule. The literal is fresh. `age` is excess.

> **From Java.** This is not nominal typing sneaking back in. A typed variable of a wider shape still assigns. Only the fresh literal is special-cased.

> **From Python.** A dataclass constructor that rejects unexpected keyword arguments is a similar kindness. A dict you already built is not re-checked that way.

## Exercise

This call is rejected. Decide whether `score` is a typo or real data. Fix it in the way that matches your decision, and say which fix you refused because it would hide a typo.

```ts-error
type Student = { name: string; score: number };

function passed(student: Student): boolean {
  return student.score >= 60;
}

console.log(passed({ name: "Ada", socre: 80 }));
```

<details>
<summary>Hint</summary>

`socre` is not a property of `Student`. The honest fix is to spell `score` correctly. Storing the object in a variable first would compile and would keep the bug.

</details>

<details>
<summary>Answer</summary>

```ts
type Student = { name: string; score: number };

function passed(student: Student): boolean {
  return student.score >= 60;
}

console.log(passed({ name: "Ada", score: 80 }));
```

The refused fix is `const input = { name: "Ada", socre: 80 }; passed(input)`. It typechecks because `input` is no longer fresh, and `passed` then reads `score`, which is `undefined` at runtime. Freshness is what caught the typo. Do not route around it.

</details>

## Sources

- [Excess property checks](https://www.typescriptlang.org/docs/handbook/2/objects.html#excess-property-checks) in the handbook's object chapter.
- [Freshness](https://basarat.gitbook.io/typescript/type-system/freshness) in TypeScript Deep Dive is the longer explanation of the same rule. This lesson uses that idea and its own example.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) is the chapter to keep open while you read it.
