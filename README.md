# trainer-engine

The shared engine behind the ullbergm exam-trainer PWAs:

- [epa-trainer](https://github.com/ullbergm/epa-trainer) — EPA Section 608 refrigerant certification and 609 MVAC
- [faa-drone-trainer](https://github.com/ullbergm/faa-drone-trainer) — FAA Part 107 remote pilot
- [fcc-commercial-trainer](https://github.com/ullbergm/fcc-commercial-trainer) — FCC commercial radio operator
- [nc-cdl-trainer](https://github.com/ullbergm/nc-cdl-trainer) — NC commercial driver's license
- [nc-locksmith-trainer](https://github.com/ullbergm/nc-locksmith-trainer) — NC locksmith license
- [nc-pesticide-trainer](https://github.com/ullbergm/nc-pesticide-trainer) — NC pesticide applicator

One engine, six faces — each app restyles the same UI through its own color
tokens and progress-bar theme (every image splits light theme over dark across
the diagonal; they come from each repo's `docs/screenshots/`):

| [nc-pesticide-trainer](https://github.com/ullbergm/nc-pesticide-trainer) | [faa-drone-trainer](https://github.com/ullbergm/faa-drone-trainer) |
| --- | --- |
| <img src="https://raw.githubusercontent.com/ullbergm/nc-pesticide-trainer/main/docs/screenshots/home.png" width="400" alt="NC Pesticide Trainer home screen in its earth-tone theme, split diagonally between light and dark mode"> | <img src="https://raw.githubusercontent.com/ullbergm/faa-drone-trainer/main/docs/screenshots/home.png" width="400" alt="FAA Drone Trainer home screen in its airfield clear-sky-blue theme, split diagonally between light and dark mode"> |
| [fcc-commercial-trainer](https://github.com/ullbergm/fcc-commercial-trainer) | [nc-cdl-trainer](https://github.com/ullbergm/nc-cdl-trainer) |
| <img src="https://raw.githubusercontent.com/ullbergm/fcc-commercial-trainer/main/docs/screenshots/home.png" width="400" alt="FCC Commercial Trainer home screen in its electric-orchid theme, split diagonally between light and dark mode"> | <img src="https://raw.githubusercontent.com/ullbergm/nc-cdl-trainer/main/docs/screenshots/home.png" width="400" alt="NC CDL Trainer home screen in its highway guide-sign-green theme, split diagonally between light and dark mode"> |
| [epa-trainer](https://github.com/ullbergm/epa-trainer) | [nc-locksmith-trainer](https://github.com/ullbergm/nc-locksmith-trainer) |
| <img src="https://raw.githubusercontent.com/ullbergm/epa-trainer/main/docs/screenshots/home.png" width="400" alt="EPA Trainer home screen in its cylinder-rose theme, split diagonally between light and dark mode"> | <img src="https://raw.githubusercontent.com/ullbergm/nc-locksmith-trainer/main/docs/screenshots/home.png" width="400" alt="NC Locksmith Trainer home screen in its polished-brass theme, split diagonally between light and dark mode"> |

Each app is a no-build static PWA. The engine is everything exam-agnostic:
the study/exam/stats UI (`js/app.js`), the FSRS scheduler (`js/fsrs.js`),
readiness projection (`js/readiness.js`), persistence (`js/storage.js`), the
service worker (`sw.js`), the structural stylesheet (`css/engine.css`), and
the shared test suites (`tests/`). The files in `MANIFEST` are copied
verbatim into every app repo by the sync workflow, which opens a PR per app
so each app's own CI gates the update. The manifest also syncs itself and an
`engine-guard` workflow, so a pull request in an app repo that edits a synced
file fails CI with a pointer back here (the sync PRs, on the `engine-sync`
branch, are exempt). The Dependabot config and a `dependabot-automerge`
workflow are synced too, so a dependency bump in any repo merges on its own
once that repo's CI is green.

## What an app owns

An app repo carries only what names its exam:

- `data/` — the question bank, page maps, `exam-config.js`, and
  `app-assets.js` (the extra files its service worker precaches)
- `css/app.css` — the color tokens (and styles for any app-module markup)
- `index.html`, `manifest.webmanifest`, `icons/`, `CNAME`, PDFs
- `tests/test.html` — the thin browser-test shell (nav + script list), plus
  an optional `tests/app-suite.js` with app-specific browser tests
- optional capability modules (see below)

## Engine extension points

- **`EXAM_CONFIG`** (`data/exam-config.js`) — everything the engine reads:
  storage keys, pass mark, `manuals`, `exams`, `tests`, `testGroups`, prose.
  Notable optional fields: `flatSections` (section numbers are topics shared
  across manuals rather than per-manual chapters), `sectionWord` (how a
  section reads in prose, default `ch.`), `requireExplanations: false`,
  `verbatimPool` + `allowDuplicateChoices` (banks reproduced from published
  pools), `coverageIntroHTML` + `showCoverage`, `licenses` (About reference
  table, with `title`). An entry in `exams` may carry `minutes`, the real
  sitting's time limit for its full `count` of questions: the mock exam then
  runs against a countdown, ends when it reaches zero with the unanswered
  questions marked wrong, and reports the time taken. Readers can turn the
  clock off on the exam screen.
- **Optional practice rules** — load `js/game-rules.js` to use
  `globalThis.TrainerGames` for adaptive card ordering, fast-answer checks,
  review milestones, streak protection, simulated opponents and grouping
  puzzles. The host supplies records, dates and random rolls. No storage,
  scheduling or interface changes occur when the file loads. Include it in
  the app asset list for offline use.
- **Capability modules** — a script loaded before `js/app.js` may attach
  `self.Problems` (calculation-drill generator) and `self.Calculator`
  (on-screen calculator); without them every drill code path is a no-op.
- **`self.APP_VIEWS`** — `{ name: render }` registers extra routed views; a
  matching nav tab routes like a built-in one, and tabs with no route are
  removed at boot. `render` receives `{ view, $, esc, go, cfg, data, save,
  toast }`. Buttons in module markup take the `btn` class to pick up engine
  button styling.
- **Tabs on a phone** — the nav links in `index.html` are listed once, in the
  order a wide screen shows them. Below 640px the engine moves them to a bar
  along the bottom: Home, Study, Exam and Stats, plus "More", which opens
  every other tab (an app's own included) as a list. Nothing in the app
  changes for this.
- **Wide screens** — a view an app registers gets the 720px reading column.
  The `panel` class gives module markup the engine's card.
- **Saved data for app views** — `data('my-view')` returns the module's own
  object inside the engine's saved state, created empty on first use; set
  fields on it and call `save()`. Keep a module's settings and progress there
  rather than in a `localStorage` key of its own, which Export, Import and
  Reset would never see. `toast('Saved.')` shows a notice that dismisses
  itself.

## Development

```
npm ci
npm run lint
npm test              # unit tests, then the fixture app's bank validation
npm run test:browser  # the browser suite against the fixture app
npm run serve         # the fixture app at http://127.0.0.1:8090/
```

### The fixture app

Bank validation (`tests/validate-bank.js`) and the browser suite
(`tests/engine-suite.js`, run inside an app's `tests/test.html`) need an app's
data, and the engine has none of its own. `fixture/` holds the app-owned half
of a trainer for a made-up exam: a 30-question bank, an exam config, a theme,
the page and test shells, and one app view. `tools/build-fixture.sh` copies
the files listed in `MANIFEST` into `.fixture/` and lays `fixture/` over them,
which is exactly what a sync leaves in an app repo, so the engine's CI runs
both suites against the engine as it stands in the pull request.

The fixture is small but holds one of everything the engine treats
specially: two manuals (one deep-linked by page, one cited by reference with
no URL), a timed and an untimed exam, an exam with nothing written for it, an
"All of the above" choice, a true/false question, named mistakes, an
illustration, and an app view that saves data. When an engine change adds a
config field or a question shape, give the fixture one, so the suites
exercise it here. A new engine-owned file must also be added to `MANIFEST`:
the fixture is assembled from that list, so a file left off it is missing in
the fixture the same way it would be missing in an app.

Each app's own CI still runs the same suites against its real bank on every
sync PR, which is where an exam-specific breakage would show.

### Dependabot pull requests

`dependabot-automerge.yml` is synced to every app. With the default token it
merges npm bumps on its own but cannot merge a pull request that edits a
workflow file (GitHub never grants that token the `workflows` permission), so
a GitHub Actions bump is left open with a comment. To have those merge too,
add a **Dependabot** secret named `AUTOMERGE_TOKEN` to each repo, holding a
token with the `repo` and `workflow` scopes:

```
gh secret set AUTOMERGE_TOKEN --app dependabot --repo ullbergm/<repo>
```
