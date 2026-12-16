---
day: 76
week: 11
title: Template literal types
summary: A type built from string pieces, so a command name or an event name can be checked spelling and all.
minutes: 25
---

A template literal type uses backticks in type position. It builds a string type from parts. The parts can be literal types, unions, and `string`.

```ts
type Status = "draft" | "final";
type StatusEvent = `status:${Status}`;

const eventName: StatusEvent = "status:draft";
console.log(eventName);
```

`StatusEvent` is `"status:draft" | "status:final"`. A union in a template expands. That is the feature. `"status:archive"` is not in the union and is an error. You get spell-checking for string protocols: event names, CSS-like tokens, HTTP methods combined with paths, translation keys.

```ts
type GetterName<K extends string> = `get${Capitalize<K>}`;
type NameGetter = GetterName<"title">;

const method: NameGetter = "getTitle";
console.log(method);
```

`Capitalize`, `Uncapitalize`, `Uppercase`, and `Lowercase` are built-in string-manipulation types. They operate on the type, not on a runtime string. `method` is the string `"getTitle"` only because you wrote that string. The type does not create a function called `getTitle`. If you need the function, write the function. The template only checks the name.

Inference inside templates is `T extends `${infer Head}:${infer Tail}` ? ...`. TypeScript 7 captures Unicode code points, so an emoji is one unit, matching what you see and what `for...of` yields. Older TypeScript split surrogate pairs. Do not depend on the old split. Do not write a template type to process human language. String types are for identifiers you control.

If the union you would generate is huge (every key of a large object, prefixed, several times), the checker spends real time on it and error messages become a wall of strings. A simple union of a dozen events is a good use. A generated type of thousands of paths is a library's problem, not a course project's.

> **From Java.** Stringly-typed APIs are a known regret. Template literal types are how TypeScript makes a string protocol less stringly, without inventing a class for every event. A class is still better when the event carries data.

> **From Python.** `Literal["status:draft", "status:final"]` is the expanded union. You write it by hand. The template is the generator.

## Exercise

`type Action = "add" | "done"`. Define `type TaskEvent = \`task.${Action}\``. Write `function isTaskEvent(value: string): value is TaskEvent` that returns true for the two real names. Use a small array and `includes`, with a `as const` array of the two events if you need a list. A simple `value === "task.add" || value === "task.done"` is clearer. Use that.

<details>
<summary>Hint</summary>

The predicate is a runtime test. The template type is the compile-time list. They must match. There is no automatic link. If you add an action, update the function.

</details>

<details>
<summary>Answer</summary>

```ts
type Action = "add" | "done";
type TaskEvent = `task.${Action}`;

function isTaskEvent(value: string): value is TaskEvent {
  return value === "task.add" || value === "task.done";
}

const name: string = "task.add";
if (isTaskEvent(name)) console.log(name);
```

Inside the `if`, `name` is `"task.add" | "task.done"`. The template built that union. The function recognized it at runtime. Neither half does the other's job. A template type on a parameter does not validate a string that arrived from `JSON.parse`. The predicate does.

</details>

## Sources

- [Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html) is the handbook page.
- [Announcing TypeScript 7.0](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) describes the Unicode change for `infer` in template literals.
- [Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html) for the `infer` form inside a template, which you should read and rarely write.
