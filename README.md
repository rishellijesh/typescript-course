# TypeScript, slowly

A ninety-day TypeScript course for someone who already programs, especially in Java or Python, and wants to learn TypeScript from scratch without rushing.

One lesson is a small slice: an explanation in original words, a few programs, and an exercise with a hint and an answer. The pace is meant for about three months, not a weekend crash course. Day 1 is open as soon as the site is published. Each day after that, one more lesson opens.

## Practice

The [practice page](https://rishellijesh.github.io/typescript-course/practice.html) has three checks you can use at any time: multiple choice, short coding answers, and interview questions. The interview prompts are the ones hiring loops actually ask (any versus unknown, structural typing, erasure, generics, discriminated unions). The wording is original. A wrong multiple-choice or coding answer stays on a review list until you get it right. Scores stay in the browser.

## Errors and the playground

The [errors page](https://rishellijesh.github.io/typescript-course/errors.html) is a drill for reading a TypeScript diagnostic: the location, the code, and the sentence. The [playground](https://rishellijesh.github.io/typescript-course/playground.html) typechecks one file in the browser. The course lessons use TypeScript 7. That compiler is a native program, so the playground uses TypeScript 6.0.3, the last JavaScript build of the checker, with strict on. Each open lesson also ends with one concept check.

## Notes

The [notes page](https://rishellijesh.github.io/typescript-course/notes.html) is a private place to write what confused you or what clicked. Notes stay in the browser that saved them. Other people cannot see them.

## Look

The page background holds short TypeScript commands, tips, tricks, and jokes. On a wide screen they sit in the side margins. On a narrower screen one line sits under the header. Bit, a small robot head, sits in the corner and gives a lesson tip or a short pep talk. The head stays still. His eyes blink, and his face changes expression for a moment before returning to the original smile. A TS badge sits on the white forehead above the face. In night mode Bit turns black with a yellow face, and the TS badge turns yellow too. Click Bit to hide the bubble, and use Another tip for the next line. The site keeps the pixel-art logo and Silkscreen headings. Buttons, cards, and progress bars use square corners and a chunky border. Day mode is a light blue and white course page. Night mode switches to a dark lesson workspace. The choice stays in the browser.

## Study

Read a lesson, type the examples (do not paste them), then try the exercise before opening the answer. Each code block has a copy button. Each open lesson has a notes box. The index can search lesson titles and summaries, including days that are still locked. The week map shows how many days in each week are marked done. Badges light up for a study streak, a finished week, and practice checks. Checkmarks, a study streak, lesson notes, practice scores, and private notes are stored in your browser. Export progress on the index writes those items to a file, and Import progress reads that file back. Clearing the site data, or switching browsers, clears them unless you have exported a copy.

The later lessons are listed on the index so the shape of the course is visible. Their full text is left off the built site until that day unlocks. The markdown sources in [`lessons/`](lessons) are in this public repository, so reading ahead is possible on purpose. The lock is a pace, not a secret.

## What the course covers

Weeks 1–2 are setup, JavaScript-for-typed-programmers, inference, and everyday types. Weeks 3–6 are objects, functions, unions, narrowing, and named types. Weeks 7–9 are classes, modules, and generics. Weeks 10–11 are utility types and the small language of types that describe other types. Week 12 is a real `tsconfig`, async code, and errors. Week 13 is two short projects and a plan for what to practice next.

The compiler the lessons assume is TypeScript 7. `strict` is on by default there. `tsc --init` also turns on extra flags (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`) that this course postpones until week 12, because they make the first examples noisy. Older tutorials that say strict mode is off, or that tell you to set `"module": "commonjs"`, are describing an earlier compiler.

## Run the site locally

```bash
npm install
npm test
npm run build
python3 -m http.server -d dist
```

Open the URL the server prints. `npm test` typechecks every example against TypeScript 7.0.2 and checks that locked lessons are not copied into the built pages.

## How the daily unlock works

[`course.json`](course.json) holds `unlockedThrough`. The site build includes the full text only for days up through that number. Day 1 starts at `1`.

[`.github/workflows/daily-lesson.yml`](.github/workflows/daily-lesson.yml) does three things:

1. On a schedule, every day at 14:00 UTC, it adds one to `unlockedThrough` (and stops at 90).
2. It commits that change on the default branch. The commit author and committer are `rishellijesh` with the GitHub noreply address `216501742+rishellijesh@users.noreply.github.com`, so the commit can count on the owner's contribution graph. The workflow does not rewrite dates.
3. It builds `dist/` and deploys GitHub Pages itself. The deploy runs in a second job, after the site file has been uploaded.

A push made with the default `GITHUB_TOKEN` does not start another Actions run, so a normal Pages setup that only rebuilds on push would stay stale. The deploy step is in this workflow for that reason.

You can run the same workflow by hand from the Actions tab (`workflow_dispatch`). The "Unlock the next lesson before deploying" box defaults to on. Turn it off when you only want to rebuild and publish the lessons that are already open. Leaving it on publishes the next day early, which skips the pace.

A push to `main` (for example, merging a pull request) builds and deploys without unlocking another day.

The workflow's token is the default `GITHUB_TOKEN`, with permission to write repository contents (the unlock commit), and to write Pages and request an OIDC token (the deploy). It does not use a personal access token or any other secret.

GitHub may start the scheduled run later than 14:00 UTC. On a public repository, GitHub can also disable scheduled workflows after a long stretch with no activity. The daily commit is activity. If the Actions tab says the schedule is turned off, re-enable it there.

If the unlock commit is rejected, check Settings → Actions → General → Workflow permissions, and allow read and write permissions for workflows. Branch protection that blocks Actions from pushing to `main` will also stop the daily commit; the workflow cannot bypass that.

## Turn on GitHub Pages

Pages does not start until the repository is told to use Actions as the source. That is a one-time setting, and this repository cannot flip it from a workflow alone.

1. Merge the course onto `main`.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. If the workflow that ran on the merge failed because Pages was still off, open **Actions → Daily lesson → Run workflow**. Uncheck **Unlock the next lesson before deploying** so day 1 is published and day 2 stays locked. Run it.
5. The site URL is `https://rishellijesh.github.io/typescript-course/`. The workflow summary also prints the Pages URL after a successful deploy.

## Sources

The lessons are written for this course. They do not copy the books below. Each day ends with links.

- [The TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript for the New Programmer](https://www.typescriptlang.org/docs/handbook/typescript-from-scratch.html)
- [TypeScript for JavaScript Programmers](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html)
- [TypeScript Deep Dive](https://basarat.gitbook.io/typescript/) by Basarat Ali Syed
- [Learning TypeScript](https://www.learningtypescript.com/) by Josh Goldberg
- [Programming TypeScript](https://www.oreilly.com/library/view/programming-typescript/9781492037644/) by Boris Cherny
- [Effective TypeScript](https://effectivetypescript.com/) by Dan Vanderkam

## Privacy

Do not commit secrets, tokens, `.env` files, or personal email addresses. The only address in this repository is the GitHub noreply address above, and it is there so the daily commit can be attributed to the account that owns the repository.
