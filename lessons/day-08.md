---
day: 8
week: 2
title: Inference
summary: The checker already knows a lot from the right-hand side. Annotations are for when it does not.
minutes: 25
---

If you write a value and a name, TypeScript usually works out the type. You do not annotate every `const`. That process is inference.

```ts
const course = "TypeScript";
const score = 10;
const passed = score >= 60;
const scores = [10, 20, 30];
```

Hover, or imagine the hover, and the types are `string`, `number`, `boolean`, and `number[]`. The checker looked at the right-hand side. It did not need a label on the left.

This is the opposite of the Java habit of writing the type twice (`String course = "TypeScript"`). It is closer to Python, where the value is enough, except that here the checker remembers the type it saw and uses it on later lines.

```ts
const score = 10;
const doubled = score * 2;
```

`doubled` is a `number` because `score` is a `number` and `*` on numbers produces a number. Inference chains. If a later line uses `doubled` as a string, the error points at that line, not at the place you omitted an annotation. The annotation was never required.

Inference stops being enough in a few situations. You will meet each of them soon:

- A function parameter has no value for the checker to read. Under `strict` that is an error, not a silent `any`.
- A `let` that is assigned before it is used can be inferred from that assignment. Annotate it when the assignment is far away, or when you want to reject a later value of a different type.
- An empty array that you push into before it escapes is often inferred from the push. Annotate an empty array when it is part of a public return type, or when the element type is a decision rather than something the first `push` happens to show.
- You want a wider type than the value suggests. `const code = "A"` is inferred as the literal `"A"`, not as `string`, when the checker can see it will not be reassigned. Day 30 is about literals. Today, notice the surprise if it shows up: a variable that holds `"A"` may be inferred as that one string, and assigning `"B"` later can fail if the name is `const` (you cannot reassign) or, with `let`, may widen. We will be precise about widening on day 30. Do not fight it with `any`.

The style this course uses: let inference work on locals. Write annotations on function boundaries, on empty collections, and anywhere the type is a decision rather than an observation.

> **From Java.** Local-variable type inference (`var score = 10`) is the same idea, years later than TypeScript's version. You already trust it for locals and not for method signatures. Keep that instinct.

> **From Python.** A variable annotation (`score: int = 10`) is optional when the value is obvious. TypeScript is stricter about parameters: it will not silently give them `any` under `strict`.

## Exercise

For each line, say the inferred type. Then find the one line that needs an annotation if it is going to be useful.

```ts
const title = "week 2";
const prices = [3, 4, 5];
const empty = [];
empty.push("notes");
let label;
label = "notes";
```

```ts-error
function takes(value) {
  return value;
}
```

<details>
<summary>Hint</summary>

Locals that are assigned before they are read can be inferred, including a `let` and an empty array that is pushed to. A parameter has no assignment for the checker to read. That is the line that fails.

</details>

<details>
<summary>Answer</summary>

`title` is the literal `"week 2"` (day 30) or, in a looser reading, `string`. `prices` is `number[]`. After `empty.push("notes")`, `empty` is a `string[]`. `label` is `string`, inferred from the assignment. The parameter `value` is the one that needs an annotation. `strict` reports `TS7006` rather than giving it `any`.

```ts
const title = "week 2";
const prices = [3, 4, 5];
const empty: string[] = [];
empty.push("notes");
let label: string;
label = "notes";

function takes(value: string): string {
  return value;
}

console.log(takes(label));
```

`title` may show up as the literal type `"week 2"` rather than `string`. Both descriptions are honest. Day 30 explains when the narrower one is kept.

</details>

## Sources

- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) opens with inference on purpose, before it asks you to annotate.
- [TypeScript Deep Dive on inference](https://basarat.gitbook.io/typescript/type-system/type-inference) is Basarat Ali Syed's short chapter on the same mechanism.
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) shows how little you have to write when the value is already informative.
