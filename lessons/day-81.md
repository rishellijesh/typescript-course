---
day: 81
week: 12
title: catch and unknown
summary: A thrown value can be anything. strict types it as unknown. Narrow before you read a message.
minutes: 25
---

JavaScript lets you `throw` any value: an `Error`, a string, a number, an object. `catch` receives that value. Under `strict`, the caught binding is `unknown`. TypeScript 7 keeps that. Do not annotate it as `any`. Do not annotate it as `Error` and hope.

```ts
function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "unknown failure";
}

function run(): string {
  try {
    throw new Error("disk full");
  } catch (error: unknown) {
    return messageOf(error);
  }
}

console.log(run());
```

`instanceof Error` is the useful narrow. Strings happen when someone wrote `throw "disk full"`. Your own code should throw `Error` or a subclass. Other people's code will not always cooperate. `messageOf` is the boundary.

A subclass is worth it when callers need to branch:

```ts
class ScoreError extends Error {
  constructor(readonly score: number) {
    super(`bad score ${score}`);
    this.name = "ScoreError";
  }
}

function parseScore(raw: string): number {
  const score = Number(raw);
  if (Number.isNaN(score)) throw new ScoreError(Number.NaN);
  return score;
}
```

Catch `ScoreError` before `Error` if you need the `score` field. `instanceof` follows the prototype chain, so a `ScoreError` is an `Error`. Order the tests from specific to general.

Empty `catch` blocks delete the failure. Log it, return a `Result`, or rethrow. Swallowing is how a program continues in a state you did not design.

`JSON.parse` throws on invalid text. The caught value is still `unknown` to you, even if you believe the engine throws `SyntaxError`. Narrow it.

> **From Java.** Catch blocks are typed. A catch of `Exception` is the wide net, and the compiler makes the type `Exception`. JavaScript does not attach a type to `throw`. `unknown` is the honest translation. Do not catch `Exception`'s cousin `any`.

> **From Python.** `except Exception as error` gives you an exception instance. `except:` with no type is the too-wide net. `unknown` forces you to write the test Python's syntax puts in the `except` line.

## Exercise

Write `function explain(error: unknown): string` that returns `error.message` for an `Error`, the string itself for a string, and `"failed"` otherwise. Call it with `new Error("nope")`, with `"nope"`, and with `12`.

<details>
<summary>Hint</summary>

`instanceof` first, then `typeof === "string"`. Numbers fall through to `"failed"`. Do not stringify every unknown. You do not know that it is safe or useful.

</details>

<details>
<summary>Answer</summary>

```ts
function explain(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  return "failed";
}

console.log(explain(new Error("nope")));
console.log(explain("nope"));
console.log(explain(12));
```

`explain` does not throw. It translates. The function that caught the value decides whether to translate, retry, or crash. Keeping that decision out of `explain` makes the helper usable in more than one catch.

</details>

## Sources

- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) for `instanceof`.
- [`useUnknownInCatchVariables`](https://www.typescriptlang.org/tsconfig/#useUnknownInCatchVariables) is the flag inside `strict` that types the catch binding as `unknown`.
- [Effective TypeScript](https://effectivetypescript.com/) treats `unknown` in `catch` as a default worth keeping. This lesson agrees and writes the helper you will reuse.
