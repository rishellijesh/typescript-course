---
day: 28
week: 4
title: A small calculator
summary: Practice day. Four operations, one function type, and no any.
minutes: 30
---

You have parameters, returns, function types, and `void`. Today they become a tiny calculator you could actually call from a prompt later. No new types. The design constraint is that each operation is data: a name, and a function, stored together.

An operation has a name and a function from two numbers to a number.

```ts
type Operation = {
  name: string;
  run: (left: number, right: number) => number;
};
```

`run` is a method-shaped property. It is not a method that needs `this`. An arrow or a function expression both work when you build the object. Prefer a function that only uses its parameters, so `this` never enters the file.

Division by zero should not throw and should not return `Infinity` quietly. Return `undefined` from a separate function, `divide`, whose return type is `number | undefined`. The other operations can stay on `Operation` and always return a number. Forcing division into the same type would push `undefined` into every operation, which is a worse API. Two shapes are allowed. Structural typing does not mean one shape for the whole program.

Printing can be a `void` function that takes an `Operation` and two numbers and logs the name and the result.

Keep `any` out. If a number comes from a string, parse it at the edge with `Number` and `Number.isNaN`, and do not let the `NaN` into `run`.

## Exercise

Write `add`, `subtract`, and `multiply` as `Operation` values. Write `divide(left, right): number | undefined`. Write `show(operation, left, right): void` that logs `` `${operation.name} = ${operation.run(left, right)}` ``. Call `show` once and call `divide` once with a zero divisor.

<details>
<summary>Hint</summary>

Each operation is an object literal. Excess property checks will catch a typo in `name` or `run` if you annotate the constant as `Operation`. Annotate them.

</details>

<details>
<summary>Answer</summary>

```ts
type Operation = {
  name: string;
  run: (left: number, right: number) => number;
};

const add: Operation = {
  name: "add",
  run: (left, right) => left + right,
};

const subtract: Operation = {
  name: "subtract",
  run: (left, right) => left - right,
};

const multiply: Operation = {
  name: "multiply",
  run: (left, right) => left * right,
};

function divide(left: number, right: number): number | undefined {
  if (right === 0) return undefined;
  return left / right;
}

function show(operation: Operation, left: number, right: number): void {
  console.log(`${operation.name} = ${operation.run(left, right)}`);
}

show(add, 2, 3);
show(subtract, 2, 3);
show(multiply, 2, 3);
console.log(divide(4, 0));
console.log(divide(4, 2));
```

`divide` is not an `Operation`. That was the design choice. If you need a list of buttons and division has to sit in the list, change `run` to return `number | undefined` for every operation, or give division a result type of its own and stop pretending the list is homogeneous. Homogeneous lists are arrays. Mixed results want a union element type, which is next week.

</details>

## Sources

- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) is the chapter this practice uses.
- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) is where `Operation` gets its shape.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) for `undefined` as a deliberate return, not as `any`.
