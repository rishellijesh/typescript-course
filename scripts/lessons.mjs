import fs from "node:fs";
import path from "node:path";
import { weekForDay } from "./weeks.mjs";

const LESSONS_DIR = path.resolve(import.meta.dirname, "../lessons");

export function parseLesson(text, filename) {
  if (!text.startsWith("---\n")) {
    throw new Error(`${filename}: missing frontmatter`);
  }
  const end = text.indexOf("\n---\n", 4);
  if (end < 0) throw new Error(`${filename}: unterminated frontmatter`);
  const data = {};
  for (const line of text.slice(4, end).split("\n")) {
    if (!line.trim()) continue;
    const splitAt = line.indexOf(":");
    if (splitAt < 0) throw new Error(`${filename}: bad frontmatter line "${line}"`);
    const key = line.slice(0, splitAt).trim();
    let value = line.slice(splitAt + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }
  const day = Number(data.day);
  const week = Number(data.week);
  const minutes = Number(data.minutes);
  if (!Number.isInteger(day)) throw new Error(`${filename}: day must be an integer`);
  if (!Number.isInteger(week)) throw new Error(`${filename}: week must be an integer`);
  if (!Number.isInteger(minutes)) throw new Error(`${filename}: minutes must be an integer`);
  if (!data.title || !data.summary) {
    throw new Error(`${filename}: title and summary are required`);
  }
  return {
    day,
    week,
    minutes,
    title: data.title,
    summary: data.summary,
    body: text.slice(end + 5).replace(/^\n/, ""),
    filename,
  };
}

export function loadLessons() {
  if (!fs.existsSync(LESSONS_DIR)) {
    throw new Error(`Missing lessons directory: ${LESSONS_DIR}`);
  }
  const files = fs
    .readdirSync(LESSONS_DIR)
    .filter((name) => name.endsWith(".md"))
    .sort();
  const lessons = files.map((name) =>
    parseLesson(fs.readFileSync(path.join(LESSONS_DIR, name), "utf8"), name),
  );
  lessons.sort((a, b) => a.day - b.day);
  return lessons;
}

export function assertCurriculum(lessons) {
  const problems = [];
  if (lessons.length !== 90) {
    problems.push(`expected 90 lessons, found ${lessons.length}`);
  }
  const titles = new Set();
  for (let n = 1; n <= 90; n += 1) {
    const lesson = lessons[n - 1];
    if (!lesson || lesson.day !== n) {
      problems.push(`missing day ${n}`);
      continue;
    }
    const expectedName = `day-${String(n).padStart(2, "0")}.md`;
    if (lesson.filename !== expectedName) {
      problems.push(`${lesson.filename} should be named ${expectedName}`);
    }
    const week = weekForDay(n);
    if (!week) problems.push(`day ${n} is outside the week plan`);
    else if (lesson.week !== week.week) {
      problems.push(`day ${n} says week ${lesson.week}, plan says week ${week.week}`);
    }
    if (titles.has(lesson.title)) problems.push(`duplicate title: ${lesson.title}`);
    titles.add(lesson.title);
    if (!lesson.body.includes("## Exercise")) {
      problems.push(`day ${n} has no exercise`);
    }
    if (!lesson.body.includes("## Sources")) {
      problems.push(`day ${n} has no sources`);
    }
    if (!lesson.body.includes("https://")) {
      problems.push(`day ${n} does not cite a link`);
    }
  }
  if (problems.length > 0) {
    throw new Error(problems.join("\n"));
  }
}
