---
day: 72
week: 11
title: Indexed access
summary: T[K] is the type of a property. Used on a union of keys, it is the union of the property types.
minutes: 25
---

If `T` is an object type and `K` is a key, `T[K]` is the type of that property. You used it as the return type of `field` on day 62. Today it is the subject.

```ts
type Task = { id: string; title: string; done: boolean };
type Title = Task["title"];
type Field = Task["id" | "done"];

const title: Title = "lab";
const field: Field = false;
console.log(title, field);
```

`Title` is `string`. `Field` is `string | boolean`, because indexing with a union of keys produces a union of the properties. That is useful and easy to overuse. `Task[keyof Task]` is the union of every property type, which is rarely a type you want to accept as a parameter. It says "some field, I will not say which." Prefer a specific key.

Indexed access works on tuples. `Pair[0]` is the first element type.

```ts
type Pair = [string, number];
type First = Pair[0];
type Either = Pair[number];

const first: First = "Ada";
const either: Either = 80;
console.log(first, either);
```

`Pair[number]` is `string | number`, every element, because a numeric index could be any position. `Pair[0]` is only the first. When you want one position, write the position. When a library gives you `T[number]`, it means the element type of an array-like `T`.

You can chain: `Task["title"]` extends string, so you could write utility types that pick through nested objects. Do that when the path is stable. A handwritten interface for the nested result is often easier to read than `Response["data"]["items"][number]`. Use the chain when the source type is generated or imported and you must follow it. Use a name when the concept is yours.

> **From Java.** `obj.field` has a type because the field has a type. You cannot spell "the type of this field" as a type-level expression detached from a value. `Task["title"]` is that expression.

> **From Python.** `TypedDict` access in a checker is similar and less uniform. Tuple index types exist in recent Python. The union-of-values behavior of `Pair[number]` is the part to remember.

## Exercise

`type Article = { title: string; tags: readonly string[] }`. Define `type Tags = Article["tags"]` and `type Tag = Article["tags"][number]`. Write `firstTag(article: Article): Tag | undefined` using `.at(0)`.

<details>
<summary>Hint</summary>

`Tags` is `readonly string[]`. `Tag` is `string`. The function does not need to mention the aliases if the return type is inferred, but the exercise asks you to use `Tag` in the return type.

</details>

<details>
<summary>Answer</summary>

```ts
type Article = { title: string; tags: readonly string[] };
type Tags = Article["tags"];
type Tag = Article["tags"][number];

function firstTag(article: Article): Tag | undefined {
  return article.tags.at(0);
}

const tags: Tags = ["ts", "course"];
console.log(firstTag({ title: "notes", tags }));
```

`Tag` is `string` here, which looks like it was not worth deriving. The derivation matters when `tags` later becomes a union of literal tag names. `firstTag` follows that change. A handwritten `string` return type would not.

</details>

## Sources

- [Indexed access types](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html) is the handbook page.
- [`keyof`](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html) supplies the unions you index with.
- [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) builds lookup types in this direction: key, then property type, then a mapped type. Tomorrow is the mapped type.
