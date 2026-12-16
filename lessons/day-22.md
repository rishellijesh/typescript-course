---
day: 22
week: 4
title: Parameters and return types
summary: A function's type is its boundary. Callers see the annotations. The body has to live up to them.
minutes: 25
---

You have been annotating functions since week 1. Today the rule gets a name. The type of a function is the types of its parameters plus the type it returns. Everything else is implementation.

```ts
function letterGrade(score: number): string {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  return "F";
}

console.log(letterGrade(91));
```

Callers of `letterGrade` can see `number` in and `string` out. They cannot see the thresholds. If you change `90` to `93`, the type stays the same and every caller still compiles. That is the deal. The type is the stable surface. If a change should break callers, it has to show up in the annotations.

A return annotation pulls mistakes inward. This body returns a number on one path and a string on another. With `: string`, the number path is an error inside the function.

```ts-error
function letterGrade(score: number): string {
  if (score >= 90) return 4;
  return "F";
}
```

Without the return annotation, inference would produce a union return type, `string | number`, and the mistake would surface at every caller that expects a string. Annotate returns on functions you export and on functions whose bodies branch.

Parameter order is part of the type. `function send(to: string, body: string)` and `function send(body: string, to: string)` are different types. Names are not. A parameter named `score` and a parameter named `points`, both `number`, are the same type from the outside. Names are for the body and for the reader. The checker matches by position.

> **From Java.** A method signature is the same idea: parameters, return, and the name is for humans. Java also has checked exceptions and overloading by type. TypeScript functions do not list exceptions. Overloading exists and is day 26. You will rarely want it.

> **From Python.** A function's hints are the signature. TypeScript checks the body against them every build, not only in a separate optional CI step.

## Exercise

Write `passed` with a `number` parameter and a `boolean` return. The cutoff is 60. Annotate both sides. Then add a second function `report` that takes a score and returns `"pass"` or `"fail"` by calling `passed`. Annotate `report` too.

<details>
<summary>Hint</summary>

`report` should not re-implement the cutoff. If the cutoff changes, one function should change.

</details>

<details>
<summary>Answer</summary>

```ts
function passed(score: number): boolean {
  return score >= 60;
}

function report(score: number): string {
  if (passed(score)) {
    return "pass";
  }
  return "fail";
}

console.log(report(60));
console.log(report(59));
```

The types would still be correct if `report` compared against `70` and ignored `passed`. The types do not check that you reused the rule. A test would. Types and tests are still different tools, as on day 6.

</details>

## Sources

- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) is the handbook chapter for this week.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) introduced the syntax. This lesson is about what the syntax is promising.
- Boris Cherny's [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) organizes a chapter around functions as the unit you design. The cutoff example is this course's.
