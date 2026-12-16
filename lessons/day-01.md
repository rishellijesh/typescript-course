---
day: 1
week: 1
title: What TypeScript is
summary: A checker that sits on top of JavaScript, and why the types disappear before the program runs.
minutes: 25
---

You already know the feeling of a language catching a mistake before the program runs. Java will not compile `String name = 3`. Python, unless you have added a separate checker, will. TypeScript is the JavaScript world's version of the first habit.

TypeScript is JavaScript plus a type system. You write files that end in `.ts`. A program called the compiler, `tsc`, reads them, reports places where the types do not line up, and emits ordinary JavaScript. Browsers and Node do not run TypeScript. They run that emitted JavaScript. The types are gone by the time the program starts. People call this erasure: the types are for you and for the checker, not for the running program.

That has a consequence that is easy to miss on the first day. A type error is not an exception. Nothing extra happens at runtime because a value was declared as a `string`. If the checker was wrong, or if you ignored it, the JavaScript still runs and does whatever JavaScript does. The safety is only as good as the check you did before you shipped.

> **From Java.** `javac` is not optional. A type error means you do not get class files (warnings aside). `tsc` can be configured to emit JavaScript anyway. We will not do that. Treat a type error as a failed build.

> **From Python.** If you have used hints and a tool such as mypy, the mood is familiar: a separate program reads the annotations. Two differences matter later. TypeScript is the normal way to write this language, not an optional pass most code skips. And TypeScript's types are structural. Week 3 is about that. Today, the familiar part is enough: annotations describe values, and a tool complains when the description and the code disagree.

JavaScript is still the language underneath. `if`, loops, objects, arrays, functions, and `null` are JavaScript. TypeScript does not replace them. When a lesson introduces a keyword, it is either a JavaScript feature or a type-level feature, and the lesson will say which.

Here is a complete program. The annotations are the `: string` after the parameter name and the `: string` after the parameter list.

```ts
function greet(name: string): string {
  return "Hello, " + name;
}

console.log(greet("Ada"));
```

Take the annotations away and what remains is legal JavaScript. Put a number where a string is required and the checker objects:

```ts-error
function greet(name: string): string {
  return "Hello, " + name;
}

console.log(greet(42));
```

The second program does not throw a TypeScript exception, because there is no such thing. The checker refuses it. If you forced the JavaScript to run, it would print `Hello, 42`, since JavaScript will turn the number into text during `+`. The type system is what makes that a mistake instead of a surprise.

Hold this picture for the rest of the course:

1. You write TypeScript.
2. `tsc` checks it and deletes the types.
3. You run the JavaScript that remains.

You do not need to install anything today. Tomorrow is the JavaScript those types attach to. The compiler arrives on day 3.

## Exercise

Write a function `twice` that takes a `string` and returns that string, a space, and the same string again. Call it with `"type"`. Then imagine the call `twice(5)`. What happens in the checker, and what would the emitted JavaScript have done if you had ignored the checker?

<details>
<summary>Hint</summary>

The parameter annotation goes after the name. The return annotation goes after the parentheses. Joining strings with `+` is enough. You do not need a method call.

</details>

<details>
<summary>Answer</summary>

```ts
function twice(word: string): string {
  return word + " " + word;
}

console.log(twice("type"));
```

`twice(5)` is a type error: `5` is not a `string`. The JavaScript that would have been emitted would still run, and `"5 5"` is what `+` would produce after coercing the number. The checker is the only thing that objects.

</details>

## Sources

- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) introduces the language as JavaScript with a type layer.
- [TypeScript for the New Programmer](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html) is the official starting point if JavaScript itself is new.
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) is the short official tour if the syntax is already familiar.
- The same split, between checking and the JavaScript that actually runs, is the opening idea of Basarat Ali Syed's [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/), Josh Goldberg's [Learning TypeScript](https://www.learningtypescript.com/), Boris Cherny's [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/), and Dan Vanderkam's [Effective TypeScript](https://effectivetypescript.com/). This course follows that shape and uses its own words.
