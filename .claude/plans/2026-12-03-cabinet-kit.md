# Design epic, part 2 — the cabinet — kit — Implementation Plan

> **For the executor (Sonnet):** one task = one fresh session (`/clear` between tasks). Work inline,
> no subagents. Read only the files the task names, this repo's `AGENTS.md` and the skills the task
> names. If the task turns out bigger than described, stop and say so — it gets split, not pushed
> through. Tick the task's box when its check passes, commit, don't push.

**Status:** planned 2026-12-03.

**Spec:** `~/work/BookedUp-front/docs/plans/2026-12-03-design-cabinet.md` (decided with the owner;
item numbers below are its). The app's side: `~/work/BookedUp-front/docs/plans/2026-12-03-design-cabinet-front.md`
— its C18–C21 wait for this plan's release.

**One branch `feature/cabinet-design` from `main`, one PR** (K1–K4), reviewed by Opus on the branch
diff; after it merges, K5 releases the next **minor** (`v0.11.0`).

## Global constraints

- Additions only; nothing removed or renamed; new props optional. The one default change: the
  unchecked `Checkbox` border (K1).
- Colours only through tokens; the «on»/«current» accent is the main button's blue (`--btn-blue-bg`,
  as `SlotPicker` selection since `v0.9.0`).
- Every new component/prop: a story and a line in `docs/agents/usage.md` (it ships with the version).
- `npm run typecheck && npm run lint:ci && npm test && npm run check:coupling` green after each task.

## Review focus

1. **`Switch` by keyboard and screen reader** (K2): Tab reaches it, Space toggles, it is announced
   as a switch with its name and state; `pending` is announced and not toggled twice.
2. **`Switch` controlled** (K2): `checked` from the parent wins — clicking calls `onCheckedChange`
   but the thumb doesn't move until the parent says so (the app holds «on» until a channel is
   really on).
3. **Sticky header inside the app's scroll box** (K3): the app's `GridBox` is a fixed-height
   `overflow: auto` box around the grid; the header must stick in **that** box, while the grid's own
   `overflow-x: auto` (`.root`) today makes `.root` the sticky container — check the story with an
   outer scroll box.
4. **Checkbox `neutral` and `error`** (K1): the new rest border doesn't break the other schemes.
5. **Current nav item** (K4) is not only colour: `aria-current="page"` is passed through and the look
   differs in more than hue (fill + weight).

---

### - [x] K1: unchecked `Checkbox` border (item 11)

**Skills:** `kit-styles`. **Files:** `Checkbox/styles.module.scss`, `docs/agents/usage.md`.

- Default scheme, unchecked rest: a `grey-400` border (inset box-shadow, as `.neutral` does — no
  layout shift), white fill; hover `grey-500`; checked unchanged. `neutral` and `error` untouched.
- `usage.md` «Styles to keep»: field, cell **and checkbox** borders are `grey-400` on white.

**Check:** `npm test`; Storybook Checkbox: an unchecked box is visible on white. Commit `style(checkbox):
a visible unchecked border`.

### - [x] K2: `Switch`, like the iPhone's (item 14)

**Skills:** `add-component`, `kit-a11y`, `kit-tests`. **Files:** create `Switch/Switch.tsx`,
`Switch.module.scss`, `Switch.stories.tsx`, `Switch.dom.test.tsx`, `index.tsx`; `package.json`
exports / `optimizeDeps` note if `add-component` says so; `docs/agents/usage.md` (table row
«an on/off setting → `Switch`»).

- Built on `@base-ui/react/switch` (installed) — real `role="switch"`, `aria-checked`, Space.
- Props: `checked`, `onCheckedChange(checked: boolean)`, `label: ReactNode`, `labelPlacement?:
  'start' | 'end'` (default `'start'`: label left, switch right — a settings row), `disabled?`,
  `pending?` (`aria-busy`, a small `Spinner` in the thumb, clicks ignored), `hint?`, `name?`.
- Look of iOS `UISwitch`: track 51×31, radius full; thumb 27px white circle, 2px inset, shadow
  `0 3px 8px rgb(0 0 0 / 15%), 0 3px 1px rgb(0 0 0 / 6%)` via a token or `colors`; off track
  `grey-200`, on track `--btn-blue-bg`; thumb slides with `transform` 200ms ease; no transition
  under `prefers-reduced-motion`. Focus ring as other controls.
- Tests: toggles by click and Space; `disabled` and `pending` don't call `onCheckedChange`; controlled
  `checked` not changed by a click alone; named by `label`.

**Check:** `npm test -- Switch`; Storybook: off, on, disabled, pending, long label. Commit
`feat: Switch`.

### - [x] K3: `ScheduleGrid` column header sticks (item 5)

**Skills:** `kit-styles`, `kit-tests`. **Files:** `ScheduleGrid/ScheduleGrid.module.scss`,
`ScheduleGrid.tsx` if the structure needs it, `ScheduleGrid.stories.tsx` (a story inside a 400px
`overflow: auto` box scrolled to 08:00).

- The columns' header row stays at the top of the **outer** scroll box when it scrolls vertically;
  the time gutter stays at the left (as now). If `.root`'s `overflow-x: auto` prevents it, move the
  horizontal scroll so the outer box does both, or make the header row its own sticky element —
  builder's call, verified in the story.
- Header background white, above items (`z-index`).

**Check:** Storybook story: scrolled down, masters' names visible; `npm test`. Commit
`fix(schedule-grid): the column header sticks`.

### - [x] K4: the current nav item (items 4, 13)

**Skills:** `add-component` (decide: a `Button` look or a `NavItem`), `kit-styles`, `kit-a11y`.
**Files:** `Button/Button.tsx` + `Button.module.scss` + story, or a new `NavItem/`; `usage.md`.

- What the app needs: a link in a nav (desktop row; a full-width row with an icon in the phone's
  sheet) — no underline, `grey-600` text, hover `grey-50` fill; **current** (`aria-current="page"`
  on it) — `grey-100` fill, `grey-900` text, weight 600. Works with `render={<Link …/>}`.
- Preferred: `Button variant="ghost" colorScheme="grey"` already exists → add the
  `[aria-current='page']` look to it (and `fullWidth` + `startIcon` for the sheet rows). A new
  component only if that can't be done without changing existing ghost buttons.
- `usage.md`: «a nav link → …, current one with `aria-current="page"`».

**Check:** Storybook: a nav row with a current item, a sheet column with icons. Commit `feat: the
current nav item`.

### - [ ] K5: release

**Skill:** `release`. Minor bump (`v0.11.0`), tag, notes listing K1–K4. Then the app's C18.
