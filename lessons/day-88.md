---
day: 88
week: 13
title: Todos in the page
summary: Capstone, part four. Render the list into DOM elements, and keep the array as the source of truth.
minutes: 30
---

A page is a bad source of truth. The list from yesterday is the source of truth. The DOM is a rendering of it. When the user adds or toggles, you compute a new list and render again. You do not walk the DOM to discover what the tasks are.

The functions below use the browser types. They typecheck in a config whose `lib` includes the DOM. They do not run inside this lesson. `render` replaces the children of a container with a button per task.

```ts
type Task = { id: string; title: string; done: boolean };

function render(container: HTMLElement, tasks: readonly Task[], onToggle: (id: string) => void): void {
  container.replaceChildren();
  for (const task of tasks) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${task.done ? "[x]" : "[ ]"} ${task.title}`;
    button.addEventListener("click", () => onToggle(task.id));
    container.append(button);
  }
}
```

`onToggle` is a callback. The page owns the list and passes a function that toggles and then calls `render` again. That closure is the entire state management you need for one list.

```ts
type Task = { id: string; title: string; done: boolean };

function render(container: HTMLElement, tasks: readonly Task[], onToggle: (id: string) => void): void {
  container.replaceChildren();
  for (const task of tasks) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = task.title;
    button.addEventListener("click", () => onToggle(task.id));
    container.append(button);
  }
}

function wire(container: HTMLElement, input: HTMLInputElement, form: HTMLFormElement): void {
  let tasks: readonly Task[] = [];
  const draw = (): void => render(container, tasks, (id) => {
    tasks = tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
    draw();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = input.value.trim();
    if (title.length === 0) return;
    tasks = [...tasks, { id: `t-${tasks.length + 1}`, title, done: false }];
    input.value = "";
    draw();
  });
  draw();
}
```

`let tasks` is inside `wire`, not a global. The listeners close over it. Reassigning `tasks` is the update. Mutating a task in place and forgetting to redraw is the bug this structure avoids, as long as every update goes through `draw`.

`event.preventDefault` is JavaScript. The form would otherwise reload the page and drop the list. The type of `event` is inferred from `addEventListener`.

This is not a framework. It is enough to see that the types from yesterday survive contact with `HTMLElement`. If you later move the list into a module and the DOM wiring into another, the import is a value import of the functions and a type import of `Task`.

## Exercise

Write `openCount(tasks: readonly Task[]): number` and use it inside `render` by setting `container.dataset.open` to the count string before creating buttons. Include the `render` function from the lesson, plus `openCount`. You do not need to call `wire` if constructing DOM nodes in a snippet is awkward. Calling `render` on `document.createElement("div")` is legal and does not attach anything to a page.

<details>
<summary>Hint</summary>

`dataset` values are strings. `String(openCount(tasks))` or a template. `replaceChildren` clears previous buttons so a second render does not duplicate them.

</details>

<details>
<summary>Answer</summary>

```ts
type Task = { id: string; title: string; done: boolean };

function openCount(tasks: readonly Task[]): number {
  return tasks.filter((task) => !task.done).length;
}

function render(
  container: HTMLElement,
  tasks: readonly Task[],
  onToggle: (id: string) => void,
): void {
  container.dataset.open = String(openCount(tasks));
  container.replaceChildren();
  for (const task of tasks) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${task.done ? "[x]" : "[ ]"} ${task.title}`;
    button.addEventListener("click", () => onToggle(task.id));
    container.append(button);
  }
}

const container = document.createElement("div");
render(
  container,
  [
    { id: "t-1", title: "lab", done: true },
    { id: "t-2", title: "read", done: false },
  ],
  () => undefined,
);
console.log(container.dataset.open);
console.log(container.childElementCount);
```

`dataset.open` is `"1"`. There are two buttons. The toggle callback is a no-op in the snippet because nothing is redrawing. In `wire`, that callback reassigns `tasks` and calls `draw`. The render function stays ignorant of where the list is stored. That ignorance is the point.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) for the `Task` the DOM code takes.
- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) for the `onToggle` callback.
- [Type Declarations](https://www.typescriptlang.org/docs/handbook/2/type-declarations.html) is why `HTMLElement` exists as a type. It comes from the DOM library, not from your code. A Node config that omits `dom` from `lib` will reject this file, and it should.
