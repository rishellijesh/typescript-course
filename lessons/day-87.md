---
day: 87
week: 13
title: A todo list, the domain
summary: Capstone, part three. Tasks as data, updated by functions that return new values.
minutes: 30
---

The second project is a todo list. Today is the domain, with no DOM. A task has an id, a title, and a done flag. The list is a readonly array. Updates return a new array.

```ts
type Task = { id: string; title: string; done: boolean };
type List = readonly Task[];
```

`add(list, title)` returns a new list with a task appended. The id can be `t-${list.length + 1}` for this exercise. That scheme collides if you delete and add. Say so in a comment and use it anyway, because a collision-resistant id is a distraction today. `toggle(list, id)` returns a new list with that task's `done` flipped, and leaves other tasks the same objects if you want, or copies them. Copying the changed task and reusing the others is enough: `[...before, { ...task, done: !task.done }, ...after]`.

`openTasks(list)` returns the tasks that are not done. It does not copy the task objects. Sharing them is fine because nothing in today's API mutates a task.

Do not use a class. The list is a value. Day 49's grade book was a class because it hid an invariant. A todo item's only invariant is "it has an id and a title," and the type already says that.

## Exercise

Write `add`, `toggle`, and `openTasks`. Start from an empty list, add `"lab"` and `"read"`, toggle the first id, and log the open titles. After the toggle, only `"read"` is open, assuming you added `lab` first and its id is `t-1`.

<details>
<summary>Hint</summary>

`add` uses `[...list, { id, title, done: false }]`. `toggle` uses `map`. If the id is missing, return the same list.

</details>

<details>
<summary>Answer</summary>

```ts
type Task = { id: string; title: string; done: boolean };
type List = readonly Task[];

// Ids are t-1, t-2, ... from the current length. Deleting would reuse an id.
function add(list: List, title: string): List {
  const id = `t-${list.length + 1}`;
  return [...list, { id, title, done: false }];
}

function toggle(list: List, id: string): List {
  return list.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
}

function openTasks(list: List): List {
  return list.filter((task) => !task.done);
}

const first = add([], "lab");
const second = add(first, "read");
const toggled = toggle(second, "t-1");
console.log(openTasks(toggled).map((task) => task.title));
```

`first` is not mutated by `add` the second time. `second` is not mutated by `toggle`. You can log `first[0]` and it is still not done, if it exists. The functions return new lists. Tomorrow's DOM code should call these functions and then redraw, rather than editing the DOM and the array in two different styles.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) for `Task`.
- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) for functions that return new values instead of mutating.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) for the readonly list those functions accept, so a caller with a frozen array is not shut out.
