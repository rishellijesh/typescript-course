import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadLessons } from "./lessons.mjs";

const coursePath = path.resolve(import.meta.dirname, "../course.json");

export function planUnlock(course) {
  const unlockedThrough = Number(course.unlockedThrough);
  const totalDays = Number(course.totalDays);
  if (!Number.isInteger(unlockedThrough) || !Number.isInteger(totalDays)) {
    throw new Error("course.json needs integer unlockedThrough and totalDays");
  }
  if (unlockedThrough >= totalDays) {
    return { changed: false, day: unlockedThrough, course };
  }
  const day = unlockedThrough + 1;
  return {
    changed: true,
    day,
    course: { ...course, unlockedThrough: day },
  };
}

function writeGithubOutput(values) {
  if (!process.env.GITHUB_OUTPUT) return;
  const lines = Object.entries(values).map(([key, value]) => `${key}=${value}`);
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join("\n")}\n`);
}

function main() {
  const dryRun = process.argv.includes("--dry-run");
  const course = JSON.parse(fs.readFileSync(coursePath, "utf8"));
  const plan = planUnlock(course);
  if (!plan.changed) {
    console.log(`Course is already fully unlocked (day ${plan.day}).`);
    writeGithubOutput({ changed: "false", day: String(plan.day) });
    return;
  }
  const lesson = loadLessons().find((item) => item.day === plan.day);
  if (!lesson) throw new Error(`No lesson file for day ${plan.day}`);
  const message = `Unlock day ${plan.day}: ${lesson.title}\n\nLessons 1–${plan.day} are now published on the site.\n`;
  console.log(message.trim());
  writeGithubOutput({ changed: "true", day: String(plan.day) });
  if (dryRun) return;
  fs.writeFileSync(coursePath, `${JSON.stringify(plan.course, null, 2)}\n`);
  fs.writeFileSync(path.resolve(import.meta.dirname, "../.git/unlock-message.txt"), message);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
