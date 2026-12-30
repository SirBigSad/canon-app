# Canon

A Bible-in-a-year app with two lenses, FAITH and ACADEMIC, for one person (owner: SirBigSad). Android first (Galaxy S26 Ultra, portrait). The design doc is `docs/DESIGN.md`; where this file differs, this file wins.

## How the owner works

- On a phone, not a computer. Plain words, no jargon.
- Pushing to `main` is the release: GitHub Actions tests, builds and posts `Canon.apk` under Releases. Confirm the run finished. Say plainly what was and wasn't tested.

## Commands

- `npm test`, `npm run build`, `npm run verify` (every chapter exactly once)
- `npm run ui` after a build: clicks through the app at phone size, pictures in `tests/shots/`
- `npm run plan` rebuilds the 365-day plan (`-- --print` lists it). `npm run data` rebuilds the texts from their sources.

## Rules

1. **Never commit CSB text**, or any other copyrighted translation, not even in a test. The badge must say what is really on screen.
2. **All 1,189 chapters are read exactly once**, counting main and second readings together, and always whole. Study notes may focus on part of a chapter.
3. **No guilt.** No "behind", "overdue" or streaks. Missed readings flow into the next Grace Days (`graceScheduler.ts`); if those run out the end date moves.
4. **Engines are pure**: today's date is passed in, never read inside.
5. **Study notes must be honest.** Name the evidence, say when something is debated, never invent a quote or a source. Bundled verse wording must match the WEB file (a test checks). A day with no notes yet still works.
6. Saved data goes through `src/db/repository.ts`. Old saves must keep opening.
7. Colors, fonts and spacing are the tokens at the top of `src/index.css`. Gold is the one accent.

## Changing the plan

The main reading order is `src/data/arc.ts`; `planBuilder.ts` splits it by word count and places the second readings. A change moves days under anyone already reading, so once the app is in use, don't change the plan without asking. Study packs (`public/data/curriculum/day_NNN.json`) are tied to a day's chapters and a test fails if they part.
