---
day: 23
week: 4
title: Optional, default, and rest parameters
summary: Three ways a JavaScript function takes a flexible number of arguments, and the type of each.
minutes: 25
---

A parameter name followed by `?` may be omitted by the caller. Inside the function its type includes `undefined`.

```ts
function label(name: string, nickname?: string): string {
  if (nickname !== undefined) {
    return `${name} (${nickname})`;
  }
  return name;
}

console.log(label("Ada"));
console.log(label("Ada", "A"));
```

Optional parameters must come after required ones. A default value is the other spelling. The caller may omit the argument, and inside the function the type does not include `undefined`, because the default has already filled it in.

```ts
function greet(name: string, greeting: string = "Hello"): string {
  return `${greeting}, ${name}`;
}

console.log(greet("Ada"));
console.log(greet("Ada", "Hi"));
```

`greeting` is a `string` in the body. The default is JavaScript. The checker infers the parameter type from the default when you omit the annotation. Writing `: string` anyway is fine and is clearer.

Do not combine `?` and a default on the same parameter. Pick one. A default is usually what you want when there is a sensible value. `?` is what you want when absence means something different from any string, and the body will branch.

A rest parameter collects extra arguments into an array.

```ts
function total(first: number, ...rest: number[]): number {
  let sum = first;
  for (const value of rest) {
    sum += value;
  }
  return sum;
}

console.log(total(1, 2, 3));
```

The type of `rest` is `number[]`, not a tuple of the exact call. Callers can pass any number of extra numbers, including zero. Rest must be last.

> **From Java.** Optional parameters do not exist. Overloads or a builder do that job. Defaults in TypeScript are real values at runtime, not just metadata. Rest is like `int... rest`, and the type is an array, not a mysterious varargs type.

> **From Python.** Defaults are familiar. The difference: a mutable default is still a trap if you write `function add(scores: number[] = [])` and then mutate that array. The default array is one array, reused across calls that omit the argument. Prefer a default only for immutable values (`string`, `number`, `boolean`) unless you have thought about this.

## Exercise

Write `joinWords` that takes a separator with a default of `", "` and a rest parameter of strings, and returns one string. `joinWords()` with no words should return `""`. `joinWords("-", "a", "b")` should return `"a-b"`.

Wait: if the separator is first and has a default, a call `joinWords("a", "b")` will treat `"a"` as the separator. Put the rest first? Rest must be last. So the separator has to be first, and callers who want the default must not pass a word in that position. One clean API is `joinWords(words: readonly string[], separator = ", ")`. Use that. The rest-parameter version is a worse API for this job. Say why in the comment you do not need to write. The answer will say it.

<details>
<summary>Hint</summary>

`words.join(separator)` is JavaScript and already returns `""` for an empty array. Annotate `words` as `readonly string[]` so callers can pass a frozen list.

</details>

<details>
<summary>Answer</summary>

```ts
function joinWords(words: readonly string[], separator: string = ", "): string {
  return words.join(separator);
}

console.log(joinWords(["a", "b"]));
console.log(joinWords(["a", "b"], "-"));
console.log(joinWords([]));
```

A rest parameter would force the separator to come first, and then a call that only passes words cannot be told apart from a call that passes a separator. Putting the list in one parameter makes the default usable. Rest is for when every trailing argument has the same role, as in `total`.

</details>

## Sources

- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) covers optional and default parameters and rest.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) is the earlier, shorter version of the same syntax.
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html) shows how little of this is new if you already write JavaScript functions.
