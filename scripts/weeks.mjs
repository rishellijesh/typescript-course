export const weeks = [
  {
    week: 1,
    title: "Starting from zero",
    start: 1,
    end: 7,
    blurb: "What TypeScript is, the JavaScript under it, and a compiler you can actually run.",
  },
  {
    week: 2,
    title: "Everyday types",
    start: 8,
    end: 14,
    blurb: "Inference, annotations, and the types you will write on ordinary lines of code.",
  },
  {
    week: 3,
    title: "Objects and arrays",
    start: 15,
    end: 21,
    blurb: "Shapes, structural typing, and the freshness rule that surprises people coming from Java.",
  },
  {
    week: 4,
    title: "Functions",
    start: 22,
    end: 28,
    blurb: "Parameters, callbacks, and the places where a function's type gets away from you.",
  },
  {
    week: 5,
    title: "Unions and narrowing",
    start: 29,
    end: 35,
    blurb: "A value with several possible shapes, and how the checker follows your if statements.",
  },
  {
    week: 6,
    title: "Naming your types",
    start: 36,
    end: 42,
    blurb: "Aliases, interfaces, enums, and a way to check a value without widening it.",
  },
  {
    week: 7,
    title: "Classes",
    start: 43,
    end: 49,
    blurb: "Familiar object-oriented syntax, under TypeScript's structural rules.",
  },
  {
    week: 8,
    title: "Modules",
    start: 50,
    end: 56,
    blurb: "Splitting a program across files, and the type information that travels with the imports.",
  },
  {
    week: 9,
    title: "Generics",
    start: 57,
    end: 63,
    blurb: "Type parameters: the same job as Java generics, with a lighter accent.",
  },
  {
    week: 10,
    title: "Utility types",
    start: 64,
    end: 70,
    blurb: "The types in the standard library that rewrite other types.",
  },
  {
    week: 11,
    title: "Types that build types",
    start: 71,
    end: 77,
    blurb: "keyof, mapped types, conditionals, and the point where you should stop.",
  },
  {
    week: 12,
    title: "A real project setup",
    start: 78,
    end: 84,
    blurb: "The tsconfig you will actually keep, plus async code, errors, and stubborn diagnostics.",
  },
  {
    week: 13,
    title: "Small programs",
    start: 85,
    end: 90,
    blurb: "Two short projects, then a plan for the month after the ninetieth day.",
  },
];

export function weekForDay(day) {
  return weeks.find((week) => day >= week.start && day <= week.end);
}
