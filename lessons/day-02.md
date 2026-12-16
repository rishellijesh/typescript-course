---
day: 2
week: 1
title: The JavaScript under the types
summary: The small set of JavaScript differences that will trip a Java or Python programmer in the first week.
minutes: 30
---

TypeScript checks JavaScript. If the JavaScript is surprising, the types will feel like they are lying. This lesson is a map of the differences that matter in the first month. You are not learning all of JavaScript today.

Names are introduced with `const` or `let`. `const` means you will not rebind the name. It does not freeze the object the name points at. `let` allows rebinding. Do not use `var`. It is older, and its scope rules are a trap.

```ts
const course = "TypeScript";
let score = 0;
score = score + 1;
```

There is one number type in the language you will run: IEEE floating point. Java's `int` and `double` are both `number` here. `10 / 4` is `2.5`, not `2`. If you want integer division, you ask for it (`Math.trunc(10 / 4)`).

Equality that you want is `===` and `!==`. They compare without converting types. `==` converts first, and it will tell you that `"" == 0` and that `null == undefined`. Leave `==` alone.

```ts
const left: number = 1;
const right: number = 2;
const same = left === left;
const different = left !== right;
```

Strings can be built with `+` or with template literals, which use backticks and `${...}` for holes. Template literals are JavaScript, not a type feature.

```ts
const name = "Ada";
const message = `Hello, ${name}`;
```

Functions come in two shapes you will see constantly. A `function` declaration is hoisted inside its scope. An arrow function is an expression. Arrows also bind `this` differently. Ignore `this` until day 25. For pure functions, either form is fine.

```ts
function add(left: number, right: number): number {
  return left + right;
}

const multiply = (left: number, right: number): number => left * right;
```

Objects are closer to Python dicts with a fixed set of keys than they are to Java classes. Keys are usually strings. You read them with a dot when the key is a valid identifier.

```ts
const student = { name: "Ada", score: 10 };
const label = student.name;
```

Arrays are objects with numeric indexes and a `length`. They grow. They are not Java arrays of a fixed size, and they are not a separate `List` type. Methods such as `push`, `map`, and `filter` are how you work with them. `map` and `filter` return new arrays.

```ts
const scores = [10, 20, 30];
const passed = scores.filter((score) => score >= 20);
```

`null` and `undefined` are two different values. Python has one absence value, `None`. Java has `null`, and its reference types do not have a second "missing" unless you reach for `Optional`. In JavaScript, `undefined` usually means "not provided" and `null` usually means "provided, and empty", but real code mixes them. TypeScript's strict settings make you deal with both. That starts in week 2.

Blocks use braces. Semicolons are optional in many places because the parser inserts them. We will write them. The bugs from a missing semicolon are rare and unpleasant.

You will meet more JavaScript as the course needs it: destructuring, modules, promises, classes. Today, be able to read the five examples above and predict what they compute.

## Exercise

What does each expression produce? Decide before you run anything.

1. `10 / 4`
2. `1 === "1"`
3. `` `score: ${1 + 2}` ``
4. `[1, 2, 3].filter((n) => n > 1).length`

<details>
<summary>Hint</summary>

`===` does not convert a string to a number. Template holes run ordinary expressions. `filter` keeps the elements for which the function returns true.

</details>

<details>
<summary>Answer</summary>

```ts-error
const strictCompare = 1 === "1";
```

```ts
const division = 10 / 4;
const label = `score: ${1 + 2}`;
const kept = [1, 2, 3].filter((n) => n > 1).length;
```

`division` is `2.5`. `1 === "1"` does not typecheck: TypeScript 7 reports `TS2367`, because a number and a string have no overlap under `===`. If the JavaScript ran, the result would be `false`. `label` is `"score: 3"`. `kept` is `2`. The variables in the earlier `!==` example were annotated as `number` so the checker would not also reject a comparison of the literal types `1` and `2`, which it knows can never be equal.

</details>

## Sources

- [TypeScript for the New Programmer](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html) spends its early pages on this same gap: the types are new, and so is a lot of the JavaScript.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) is the handbook chapter this week's type lessons sit on.
- Josh Goldberg's [Learning TypeScript](https://www.learningtypescript.com/) opens the same way, by separating JavaScript habits from type syntax. The comparisons in this lesson are written for Java and Python rather than taken from that book.
