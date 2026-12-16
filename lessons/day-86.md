---
day: 86
week: 13
title: Flash cards, the quiz loop
summary: Capstone, part two. Run a deck against a list of answers and summarize the grades.
minutes: 30
---

Yesterday's functions grade one card and find one unseen card. Today a pure function runs a whole quiz. Input is the deck and a list of answer strings. Output is the grades and a count. No `readline`, no files. A later interface can collect the answers and call this function. The logic stays testable.

`play(deck, answers)` walks the deck in order. Answer `i` belongs to card `i`. If there are fewer answers than cards, stop. Extra answers are ignored. Each pair goes through `grade`. The return value is `{ grades: Grade[]; correct: number }`.

A summary function takes the grades and returns a string such as `"1 of 2 correct"`. It counts `kind === "correct"` rather than trusting the `correct` field blindly... it can use the field if you pass the whole result. Count from the grades so the summary has one source.

Keep the case-sensitive trim from yesterday. Copy the types into the file so this lesson stands alone. Repetition of twenty lines is cheaper than a broken import in a lesson that is supposed to compile by itself.

## Exercise

Write `play` and `summary`. Play the two-card deck with answers `["4", "nope"]`. Log the summary. The correct count is 1.

<details>
<summary>Hint</summary>

Loop with an index while `i < deck.length && i < answers.length`. Push `grade(deck[i], answers[i])` only after you have checked that both elements exist, so `noUncheckedIndexedAccess` would be satisfied too.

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
  if (attempt.trim() === card.answer.trim()) {
    return { kind: "correct", cardId: card.id };
  }
  return { kind: "incorrect", cardId: card.id, attempt };
}

function play(deck: Deck, answers: readonly string[]): { grades: Grade[]; correct: number } {
  const grades: Grade[] = [];
  const limit = Math.min(deck.length, answers.length);
  for (let i = 0; i < limit; i += 1) {
    const card = deck.at(i);
    const attempt = answers.at(i);
    if (card === undefined || attempt === undefined) break;
    grades.push(grade(card, attempt));
  }
  const correct = grades.filter((item) => item.kind === "correct").length;
  return { grades, correct };
}

function summary(grades: readonly Grade[]): string {
  const correct = grades.filter((item) => item.kind === "correct").length;
  return `${correct} of ${grades.length} correct`;
}

const deck: Deck = [
  { id: "c-1", prompt: "2 + 2", answer: "4" },
  { id: "c-2", prompt: "3 + 3", answer: "6" },
];
const result = play(deck, ["4", "nope"]);
console.log(summary(result.grades));
console.log(result.correct);
```

`at` plus the undefined check is the index access a future `noUncheckedIndexedAccess` flag will accept unchanged. The summary does not look at `result.correct`, so a bug in that count would not affect the string. The log of `result.correct` is there so you can see the two agree. If they ever do not, the grades are the source of truth.

</details>

## Sources

- [More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html) for the shape of `play`.
- [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) for `item.kind === "correct"`.
- [Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) for the array you walk. A command-line prompt can call `play` later. It does not belong inside it.
