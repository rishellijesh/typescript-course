---
day: 74
week: 11
title: Conditional types
summary: A type that chooses between two types with T extends U ? A : B.
minutes: 25
---

A conditional type `T extends U ? A : B` picks `A` when `T` is assignable to `U`, and `B` otherwise. It is a type-level `if`. It does not run, and it does not narrow a value by itself.

```ts
type IsString<T> = T extends string ? true : false;

type A = IsString<string>;
type B = IsString<number>;

const yes: A = true;
const no: B = false;
console.log(yes, no);
```

The useful form distributes over unions. If `T` is a naked type parameter and it is a union, the conditional applies to each member and unions the results. `Exclude<T, U>` is defined along these lines: keep members of `T` that do not extend `U`. You do not need to reimplement `Exclude`. You need to recognize the form when you read it, and write a small one when a utility is not quite right.

```ts
type NotNull<T> = T extends null | undefined ? never : T;
type Clean = NotNull<string | null | undefined>;

const title: Clean = "notes";
console.log(title);
```

`never` in a union disappears. `string | never` is `string`. That is why conditional types use `never` to delete a member. `NonNullable` is this pattern.

Do not use a conditional type where a function and a narrow would do. `IsString<typeof value>` does not test `value` at runtime. It answers a question about a type you already have. If you have a value of `string | number`, use `typeof` in an `if`.

Conditional types get hard to read quickly. One condition, named, is a reasonable type. A condition inside a condition inside a mapped type is a puzzle. Day 77 is permission to stop. If the next person cannot read it, including you next month, write a simpler type and a function.

> **From Java.** There is no type-level conditional. Overloads and subclasses encode the choice in the value world. TypeScript can encode some choices entirely in the types. That power is optional. You can write programs without it.

> **From Python.** `typing` has grown conditional-like tools and they are less common in application code than in libraries. The same split applies: application code should stay readable.

## Exercise

Write `type ElementOrSelf<T> = T extends readonly unknown[] ? T[number] : T`. Check it with two annotations: an array of numbers should yield `number`, and a string should yield `string`. You do not need a function.

<details>
<summary>Hint</summary>

`const numberElement: ElementOrSelf<number[]> = 1` and `const text: ElementOrSelf<string> = "Ada"`. `unknown[]` in the condition matches arrays of anything. `T[number]` is the element.

</details>

<details>
<summary>Answer</summary>

```ts
type ElementOrSelf<T> = T extends readonly unknown[] ? T[number] : T;

const numberElement: ElementOrSelf<number[]> = 1;
const text: ElementOrSelf<string> = "Ada";
console.log(numberElement, text);
```

`ElementOrSelf<string | number[]>` distributes, because the type parameter is naked in the condition. The result is `string | number`. If you wrap the check so `T` is not naked (`[T] extends [readonly unknown[]]`), distribution stops. You do not need that form today. You need to know it exists so a library conditional that does not distribute is not a mystery. The handbook page on conditional types shows the wrapped form.

</details>

## Sources

- [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html) is the handbook page, including distribution.
- [Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) for `Exclude` and `NonNullable`, which are conditionals you already call.
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/type-system) treats conditional types as the point where the type system becomes its own language. Day 77 tells you not to live there.
