---
day: 67
week: 10
title: Exclude, Extract, and NonNullable
summary: Utilities that filter a union, keeping members or dropping them.
minutes: 25
---

`Exclude<T, U>` removes from `T` every member assignable to `U`. `Extract<T, U>` keeps only those members. `NonNullable<T>` removes `null` and `undefined`.

```ts
type Id = number | string | null;
type PresentId = NonNullable<Id>;
type TextId = Extract<Id, string>;
type NotString = Exclude<Id, string>;

const present: PresentId = 3;
const text: TextId = "s-1";
const other: NotString = null;
console.log(present, text, other);
```

`PresentId` is `number | string`. `TextId` is `string`. `NotString` is `number | null`. The utilities distribute over unions: they apply to each member. That is why this works without a loop. Week 11 shows the conditional type that implements the idea. You can use the utilities without reading that definition.

`NonNullable` is the one you will want after a `Map.get` or a `find` only if you have already proved the value is present and you need a type that says so. Usually a narrow (`if (value !== undefined)`) is clearer, because it is a real check. `NonNullable` does not check anything at runtime. Writing `value as NonNullable<typeof value>` is a cast. Do not do that to skip a null check.

`Exclude` is useful when a union gained a member you want to forbid at one function's boundary. `Extract` is useful when you want only the string members of a mixed id. If the union is a discriminated union of objects, prefer a narrow on `kind` over `Extract`. `Extract<Assignment, { kind: "essay" }>` works and is harder to read than `assignment.kind === "essay"`.

> **From Java.** There is no union to filter. The closest feeling is a cast to a subtype, which is exactly the move this lesson tells you not to confuse with `NonNullable`. These utilities change types. They do not test values.

> **From Python.** `None` filtering in a checker is `NonNullable`. Python does not have `Exclude` as a widely used builtin. A union of `int | str | None` filtered by hand is the long version.

## Exercise

`type Input = "a" | "b" | "c" | undefined`. Define `Letters` as the non-null version and `NotA` as the letters except `"a"`. Write a function `isNotA(value: Letters): value is NotA` that returns whether the value is not `"a"`. Call it with `"b"`.

<details>
<summary>Hint</summary>

`Letters` is `NonNullable<Input>`. `NotA` is `Exclude<Letters, "a">`. The predicate's body is `return value !== "a"`.

</details>

<details>
<summary>Answer</summary>

```ts
type Input = "a" | "b" | "c" | undefined;
type Letters = NonNullable<Input>;
type NotA = Exclude<Letters, "a">;

function isNotA(value: Letters): value is NotA {
  return value !== "a";
}

const value: Letters = "b";
if (isNotA(value)) console.log(value);
```

Inside the `if`, `value` is `"b" | "c"`. `undefined` was removed by `NonNullable` before the function ever saw it. The predicate removes `"a"`. Two different filters: one is a type alias with no runtime effect, and one is a function that actually tests. Keep that distinction.

</details>

## Sources

- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) defines `Exclude`, `Extract`, and `NonNullable`.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) is the runtime companion. Utilities do not replace it.
- [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html) are how `Exclude` is implemented. Day 74 opens that definition.
