---
day: 85
week: 13
title: Flash cards, the model
summary: Capstone, part one. Types for a deck of cards, and a pure function that grades an answer.
minutes: 30
---

The last week is two small programs. The first is a flash-card deck you could later wrap in a command-line prompt. Today is the model and the grading rule. No classes required. No `any`.

A card has an `id`, a `prompt`, and an `answer`, all strings. A deck is a readonly array of cards. Grading an attempt returns a discriminated union: correct, or incorrect with the attempt you typed.

```ts
type Card = { id: string; prompt: string; answer: string };
type Deck = readonly Card[];
type Grade =
  | { kind: "correct"; cardId: string }
  | { kind: "incorrect"; cardId: string; attempt: string };
```

`grade(card, attempt)` trims both strings and compares them. Empty attempts are incorrect, not a special third state. Case-sensitive is fine and should be stated in the function's name or in a one-line comment so you do not "fix" it later by accident. Keep it case-sensitive.

`firstUnseen(deck, seenIds)` returns the first card whose id is not in `seenIds`, or `undefined`. `seenIds` can be `readonly string[]`. Do not mutate the deck.

This is the whole domain. A UI, a file format, and a timer are not part of today. If you want them, they sit on top of these types tomorrow.

## Exercise

Write the types, `grade`, and `firstUnseen`. Grade a card with the right answer and the wrong answer. Ask `firstUnseen` for a deck of two cards when the first id has been seen.

<details>
<summary>Hint</summary>

`attempt.trim() === card.answer.trim()` is the comparison. `deck.find((card) => !seenIds.includes(card.id))` is the search. `find` returns `Card | undefined`.

</details>

<details>
<summary>Answer</summary>

```ts
type Card = { id: string; prompt: string; answer: string };
type Deck = readonly Card[];
type Grade =
  | { kind: "correct"; cardId: string }
  | { kind: "incorrect"; cardId: string; attempt: string };

function grade(card: Card, attempt: string): Grade {
  // Comparison is case-sensitive.
  if (attempt.trim() === card.answer.trim()) {
    return { kind: "correct", cardId: card.id };
  }
  return { kind: "incorrect", cardId: card.id, attempt };
}

function firstUnseen(deck: Deck, seenIds: readonly string[]): Card | undefined {
  return deck.find((card) => !seenIds.includes(card.id));
}

const first: Card = { id: "c-1", prompt: "2 + 2", answer: "4" };
const second: Card = { id: "c-2", prompt: "3 + 3", answer: "6" };
const deck: Deck = [first, second];
console.log(grade(first, "4").kind);
console.log(grade(first, "5").kind);
console.log(firstUnseen(deck, ["c-1"])?.prompt);
```

Name the cards instead of indexing the deck with a non-null assertion. `deck[0]` is the shorter spelling and the one that starts a habit of `!`. The names make the assertion unnecessary. That is day 82 showing up inside a project.

</details>

## Sources

- [Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html) for `Card` and the `Grade` union.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) for what tomorrow's loop will do with `kind`.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) for `readonly` arrays, which is the deck.
