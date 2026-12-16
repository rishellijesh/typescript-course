---
day: 80
week: 12
title: async functions and fetch
summary: Await a promise, type the JSON you get back as unknown, and do not trust response.json's any.
minutes: 30
---

Day 69 introduced `Promise<T>`. Today you call something that returns one. `fetch` is the browser (and modern Node) function for HTTP. It returns `Promise<Response>`. `response.json()` returns `Promise<any>` in the DOM types. That `any` is the hole from day 12, sitting at the edge of your program. Put the result in `unknown` immediately, then narrow.

```ts
type Student = { name: string; score: number };

function isStudent(value: unknown): value is Student {
  if (typeof value !== "object" || value === null) return false;
  if (!("name" in value) || !("score" in value)) return false;
  const record = value as { name: unknown; score: unknown };
  return typeof record.name === "string" && typeof record.score === "number";
}

async function loadStudent(url: string): Promise<Student | undefined> {
  const response = await fetch(url);
  if (!response.ok) return undefined;
  const body: unknown = await response.json();
  if (!isStudent(body)) return undefined;
  return body;
}
```

`response.ok` is false for HTTP statuses outside the 200 range. `fetch` does not throw for those. It throws for network failure. Both failures exist. The function above turns an HTTP error and a bad body into `undefined`. A `Result` from day 63 is the better return if the caller must see why it failed. `undefined` is enough for this lesson.

The cast inside `isStudent` is a small, local one, after `in` checks, so the property reads are `unknown` rather than `any`. The predicate's promise is still your job. The cast does not check `name`. The `typeof` checks do.

You will not run `loadStudent` in the exercise against a real server. The typecheck is the point. When you do run one, start the dev tools or a log, and expect CORS and status codes to be runtime concerns the types will not mention.

`async` functions return promises even when you return a plain value. Callers must `await` them or attach `.then`. A floating promise, one you neither await nor return, drops errors on the floor. `void loadStudent(url)` is an explicit "I am ignoring this" and should be rare.

> **From Java.** `CompletableFuture` and checked HTTP clients are the cousins. `fetch` will not throw on a 404. That is closer to checking a status code than to catching `IOException`, and you still catch the network failure.

> **From Python.** `async def` and `await`, plus `response.ok`, feel like `aiohttp`. `response.json()` in Python returns a decoded object with no static type. `unknown` is you refusing to pretend it has one.

## Exercise

Write `isTitleList(value: unknown): value is string[]` and `async function loadTitles(url: string): Promise<string[] | undefined>` that fetches, checks `response.ok`, parses JSON as `unknown`, and returns the list only if the predicate passes. Do not call it. Exporting is unnecessary. The function existing and typechecking is the goal. Call a fake `json` only if you want a runtime log. You do not.

<details>
<summary>Hint</summary>

Copy the structure of `loadStudent`. The predicate uses `Array.isArray` and checks every element with `typeof`. Remember that `Array.isArray` on unknown yields `any[]` in the standard types. The element checks are what make the predicate honest.

</details>

<details>
<summary>Answer</summary>

```ts
function isTitleList(value: unknown): value is string[] {
  if (!Array.isArray(value)) return false;
  for (const element of value) {
    if (typeof element !== "string") return false;
  }
  return true;
}

async function loadTitles(url: string): Promise<string[] | undefined> {
  const response = await fetch(url);
  if (!response.ok) return undefined;
  const body: unknown = await response.json();
  if (!isTitleList(body)) return undefined;
  return body;
}

void loadTitles;
```

`void loadTitles` references the function so the file uses it, without sending a request. Delete that line when you call `loadTitles` from a real `main`. The annotation `const body: unknown` is the important line. Without it, `body` is `any` and the predicate is optional in the checker's eyes. Make it mandatory by the annotation.

</details>

## Sources

- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) covers async call signatures.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) for the predicate on JSON.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) on `unknown` and `any`, which is the whole argument for annotating `body`.
