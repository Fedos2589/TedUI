# Usability fixes — kit — Implementation Plan

> **For the executor (Sonnet):** one task = one fresh session (`/clear` between tasks). Work inline,
> no subagents. Read only the files the task names, this repo's AGENTS.md and the skills a task names
> (`kit-tests` for tests). If the task turns out bigger than described, stop and say so — it gets split,
> not pushed through. Tick the task's box when its check passes, commit, don't push.

**Status:** planned 2026-12-15, from the usability walkthrough of BookedUp-front (triage U8). The app's plan:
`~/work/BookedUp-front/docs/plans/2026-12-15-usability-fixes-front.md` — its task X1 bumps the kit after K1–K3.
Findings ids (`book:01.4` …) are rows of `~/work/BookedUp-front/docs/usability/<file>.md`.

**Branch:** `fix/usability` from `main`, K1a–K3 in one PR; then a minor release (skill `release`).

## Global constraints

- **The look does not change** in K1: sizes, paddings and colours stay; only what the finger can hit grows.
- Every change has a story state and a DOM test; `npm test`, `npm run test:stories`, `npm run build-storybook`
  green before each commit.
- Breakpoints through the mixins; `dvh`, not `vh`; tokens, no raw colours.

---

### K1: a 44 px hit area on touch screens — split into K1a–K1c

Seen in every flow: the password eye 20×20, a sheet's cross 24×24, `Switch` 44×26 / 36×22, `Button` `small`
(32) and `medium` (40), `IconButton` 20–24, `TagSelect` chips and `TabsRounded` items 32, `PhoneNumberField`'s
country chip 40×22. Eight component families in one session was too much, so it is three tasks; K1a first
(it creates the mixin the others use). Rules for all three:

- Mixin `touch-target` (K1a): under `@media (pointer: coarse)` the element gets `position: relative` and a
  centred `::after` of at least 44×44 (`max(100%, 44px)`: the element's own size when larger). Not on `nav` buttons
  that are already full-row.
- Neighbours must not overlap: where two targets sit closer than 44 between centres (an interval's trash and
  «+»), the gap in the component grows on coarse pointers — or stop and list them for the app.
- If a component's markup cannot take a pseudo-element (a native input), say so instead of wrapping it.
- **Check (each):** the tests assert the mixin's rule is applied (jsdom does not lay out — test the rule's
  presence, as `kit-tests` says); in Storybook with touch emulation at 390 px each control reacts to a tap just
  outside its drawn edge.

#### - [x] K1a: the mixin, `Button`, `IconButton`

**Files:** `styles/mixins.scss`, `Button/Button.module.scss`, `IconButton/IconButton.module.scss`, their
`*.dom.test.tsx` and stories. Commit `fix: a 44 px hit area on touch screens (Button, IconButton)`.

#### - [x] K1b: `Switch`, `Modal` close button, `Input` password toggle

Done: `Switch` got the mixin. The `Modal` cross is an `IconButton`, covered by K1a. The kit has no password
toggle (the eye is the app's `endIcon`): it is fixed in the app if that is not a kit `IconButton`.

**Files (planned; only `Switch` was touched, see above):** `Switch/Switch.module.scss`, `Modal/Modal.module.scss`, the `Input` password-toggle styles under
`Input/InputShell/`, their tests and stories. Commit `fix: a 44 px hit area on touch screens (Switch, Modal, Input)`.

#### - [x] K1c: `TagSelect`, `TabsRounded`, `PhoneNumberField`

Done: chips are `Tag` — the mixin is on clickable `Tag` (on the body of a split tag, so it does not cover its
remove button); `TagSelect` gap is 12px on coarse pointers. `TabsRounded` tabs got it; in the `scrollable`
variant the area is cut at the list's edge (≈4px beyond the tab). `PhoneNumberField`'s country chip is a `Button`:
covered by K1a. **For the app:** small `Tag`s (28px) in any other row with a gap under 16px still have
overlapping areas (the later one wins) — the app's own rows, not the kit's.

**Files:** `TagSelect/TagSelect.module.scss`, `TabsRounded/styles.module.scss`,
`PhoneNumberField/PhoneNumberField.module.scss`, tests and stories (`TabsRounded` has no test yet — add one).
Also the neighbour-gap list for the app. Commit `fix: a 44 px hit area on touch screens (chips, tabs, phone)`.

### - [x] K2: `SlotPicker` — the month, the scroll, the class name, empty days

`book:01.4, 01.5, 07.3, 10.2`.

**Files:** `SlotPicker/SlotPicker.tsx`, `SlotPicker/SlotPicker.module.scss`, `SlotPicker/SlotPicker.stories.tsx`,
`SlotPicker/SlotPicker.dom.test.tsx`.

- A day label may carry a `month` (ready text from the consumer, like the other labels): shown above the first
  day of each month in the row (and the first day shown).
- The day row shows it scrolls: a fade at the edge that has more days, gone at the end; the last visible day is
  cut by half, not at its edge.
- A slot's `hint` uses at least `t4` (12/18) — the class name is the main word of a class, it was 9 px.
- An `empty` day reads as «no time» and not «switched off»: grey-500 text on white (contrast ≥ 4.5:1), the
  selected empty day keeps the selected look.

**Not done:** «the last visible day is cut by half» (CSS cannot promise it); only the fade at the scrolling edge.

**Check:** tests for `month` rendering and the hint's variant; axe stories green. Commit
`feat(SlotPicker): month labels and a visible scroll`.

### - [x] K3: chosen chips look chosen; the combobox search starts empty

`first-booking:04.2` (weekday chips: «вт» looks chosen when none is), `book:02.1` (the search opens with the
chosen option typed in).

**Files:** `TagSelect/*`, `Combobox/*` (the mobile sheet's search), their stories and DOM tests.

- `TagSelect`: unselected and selected differ by more than a shade — selected filled `blue-300` with white text
  and `aria-pressed`/`aria-checked` as now; hover on unselected never looks selected.
- `Combobox` on the mobile sheet: the search field opens empty (the chosen option is marked in the list instead);
  the search is hidden when the list has 7 options or fewer (a prop `searchThreshold`, default 7).

**Check:** tests for both; Storybook at 390 px. Commit `fix: chosen chips look chosen, the search starts empty`.

#### - [x] K1d (from the review of #39): `Combobox` clear/chevron, `NavMobileHeader` back button

Done in the same PR: both got `touch-target` (the back button is `absolute`, and `static` when left-aligned: the
mixin takes the position as a parameter).

### Later, only if the app's V1 confirms

- **K4 — a 24-hour `TimePicker`** (`first-booking:01.1, 04.3`): if a Russian phone shows AM/PM in the native
  field, the picker gets its own 24-hour input; planned then, not now.
