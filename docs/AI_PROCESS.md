# Agentic development process

How I used AI agents on this assignment: the tooling, the workflow, and a per-task log of what I asked for, what I corrected and how I verified the result.

## Tooling

- **Claude Code** (CLI) is the primary agent.
- **Shared agent instructions**: `AGENTS.md` holds the project rules, commands and conventions in an agent-agnostic form (so Codex and others work too). `CLAUDE.md` imports it and adds Claude-specific notes.
- **`.claude/settings.json`**:
    - Pre-approves safe, read-only or local commands (typecheck, build, format, `git status/diff/log`).
    - `git commit`, `git push` and adding or removing dependencies always need my approval.
    - Force-push and `reset --hard` are denied.
    - PostToolUse hooks run on every file the agent edits:
        - `format.sh` runs Prettier, so formatting never needs its own commit.
        - `lint.sh` runs ESLint on files in `client/**` and `server/**`. Lint errors are sent straight back to the agent, so it fixes them right away instead of me catching them in review.
- **`/task <ID>` skill** (`.claude/skills/task/SKILL.md`) gives a repeatable per-task workflow: understand → plan (**stop for my approval**) → implement → verify → document → commit (with my approval).

## Principles

- **I decide, the agent proposes.** Every non-trivial task starts with a plan that I review and correct before any code is written.
- **Assignment rules live in context.** The hard constraints (frozen props API, no component libs, no Tailwind, presentational components) are in `AGENTS.md`, so they don't depend on me remembering to repeat them.
- **Verification is not optional.** Typecheck, build, and checking the running app or Storybook happen before a task counts as done.
- **Small scope.** One task per session and one task per commit where possible, with the task ID in the commit message.
- **Honest log.** The task log below records wrong turns and corrections as well as successes.

## Setup notes

- 2026-12-04: Agent setup (`AGENTS.md`, `CLAUDE.md`, settings, hook, `/task` skill) was created with Claude Code. Its first pass at checking the repo found two pre-existing problems:
    - `pnpm lint` is broken: ESLint 9 is installed but the config is still the legacy `.eslintrc.cjs`.
    - `tsc` reports 3 errors in the `List` and `ListItem` stories.

  Both are tracked as bug-fix candidates ("fix all other bugs").
- 2026-12-04: I asked for a lint hook that also covers `server/**`. That required:
    - migrating the client to an ESLint 9 flat config (`client/eslint.config.js`, replacing `.eslintrc.cjs`), which also fixes the broken `pnpm lint`
    - adding ESLint to the server (`server/eslint.config.mjs`).

  The agent's `pnpm add` was blocked by my own permission rule (adding dependencies needs approval), so I ran the install myself.
- 2026-12-04: Fixed the Storybook issues that the new lint and `tsc` setup exposed:
    - 6 lint errors: story types were imported from the renderer package; they now come from `@storybook/react-vite`.
    - 3 type errors: `List` stories were typed against `ListItem`, the `action` import was stale, and the `ListItem` story used a `checked` arg that doesn't exist (it should be `isDone`).
    - Modernized `.storybook/main.ts` and `preview.tsx` for v9 and removed the dead `autodocs` option.

  Verified with `tsc`, ESLint (0 errors) and a Storybook build that lists all 9 stories.

## Task log

<!--
Template (copy for each task):

### <ID>: <short title>
- **Asked:** what I asked the agent to do (prompt summary).
- **Agent proposed:** plan / approach in 1–3 bullets.
- **My corrections / decisions:** what I changed, rejected or decided myself, and why.
- **Verification:** how it was checked (tsc/build, app, Storybook, curl…).
- **Notes:** anything surprising, time spent, follow-ups.
-->

### Done before the agent setup

Tasks B2, F1, F2, F7, F8, F9, UI1, UI2 and UI3 were completed before this setup existed (see git history).

> TODO (me): briefly describe how AI was or wasn't used for these.

### SB1: Layout stories
- **Asked:** `/task SB1`.
- **Agent proposed:**
    - Build `Layout.stories.tsx` from the real components (`Header`, `List`/`ListItem`, `Footer`, `Loading`, `Error`), wrapped in a `Container` decorator so the stories match the app.
    - Five stories: Empty, WithItems, ManyItems, Loading, Error.
    - Rejected alternatives: grey placeholder boxes (don't show the real layout), rendering `<App />` (depends on the API server).
- **My corrections / decisions:** approved the plan as proposed.
- **Verification:**
    - `tsc`, ESLint, client build and Storybook build all pass, and the build lists all 5 `layout--*` stories.
    - The agent took headless-Chrome screenshots of the built stories:
        - `Empty` confirms B2: the footer is pinned to the bottom.
        - `ManyItems` shows the layout overflowing the viewport.
- **Notes:**
    - The first draft passed `children` as arrays of elements without keys, which would trigger React key warnings. The agent caught this before verifying and switched to fragments.
    - **Bug found (not fixed here):** `Container` is `height: 100vh` with `align-items: center`, so a layout taller than the viewport overflows at the top and can't be scrolled into view. Candidate fix: `min-height: 100vh` plus vertical padding. Tracked as a separate bug fix.

### SB2: Button variant stories
- **Asked:** `/task SB2`.
- **Agent proposed:**
    - The agent found that `Button` (built in F9) had **no variants** to show: every button was the same green circle, including delete.
    - **Option A:** add `primary` / `secondary` / `danger` variants first, then write stories for them.
    - **Option B:** only write stories for the existing icons and `type` values.
    - It recommended A, split into two atomic commits (`F9:` variants, `SB2:` stories).
- **My corrections / decisions:** chose Option A.
- **Verification:**
    - `tsc`, ESLint, client build and Storybook build all pass, with 4 `button--*` stories.
    - Headless-Chrome screenshots:
        - `AllVariants` and `Danger`: the icon picker control works.
        - `Form`: submit is primary, cancel is secondary.
- **Notes:**
    - The `variant` prop is optional and defaults to `primary`, so existing usages didn't change.
    - Also restored a visible `:focus-visible` ring, which `all: unset` had removed.
    - In the first screenshot the `AllVariants` grid stretched to full width and cut off a column. Fixed with `inline-grid`.
    - Follow-ups found (not fixed here):
        - `Button` can't be `type="button"`, so a typeless `Button` inside a form submits it.
        - Icon-only buttons have no accessible label.
        - The `Form` buttons have no gap from the input or each other.
        - In `ListItem`, the edit (pencil) button calls `onItemDelete` and the trash button has no handler. To be fixed in F4/F6.

### Fixes: Button default type, Container overflow
- **Asked:** fix the two bugs found during SB1/SB2 in two separate commits. I added the constraint that **no props may change**.
- **Agent did:**
    - **`Button`:** `type` keeps its `"submit" | "reset"` union. The component now falls back to `type="button"` when no `type` is passed, so a typeless `Button` inside a form no longer submits it.
    - **`Container`:** CSS-only change from `height: 100vh` to `min-height: 100vh`, plus vertical padding and `width: 100%` instead of `100vw` (avoids a horizontal scrollbar).
- **My corrections / decisions:** the props constraint above. The agent's plan only said "default `Button` type to `button`" and didn't say how. Without the constraint, adding `"button"` to the `type` union would have been an obvious way to do it, and that would have changed the API.
- **Verification:**
    - `tsc` and ESLint pass.
    - Headless-Chrome screenshots of the `Layout` stories:
        - `ManyItems`: the top of the card is visible and the rest scrolls.
        - `Empty`: unchanged, centred with the footer pinned to the bottom.
- **Notes:** the `Button` fix was checked by reading the code only (`type ?? "button"`). It wasn't tested in the browser.

### F3: Add a todo item (+ Form gap, fetch abort)
- **Asked:** `/task F3`.
- **Agent proposed:**
    - `Header`'s props are frozen and `onItemAdd` receives the finished label, so the add button ↔ `Form` toggle lives in `Header` as local view state. Blank (whitespace-only) labels are ignored and the form stays open. Cancel closes it.
    - `useListItems` gets `addItem(label)`: POST `{ label, isDone: false }`. The server already sets `createdAt` and json-server assigns `id`, so no server change. The response is validated with an `isItem` type guard instead of a cast.
    - **Pessimistic** add (item appears after the server responds) rather than optimistic with a temporary id + rollback. More honest for a localhost API, and the item sorts with its real `createdAt`.
    - The F7 sort was pulled out into a pure `sortItems()` so the initial load and `addItem` share it.
    - Listed as follow-ups: `fetchItems` cast + missing AbortController, no gap in the `Form`.
- **My corrections / decisions:** approved the plan and asked to also fix two follow-ups in this pass: the `Form` button gap and the `AbortController` in the items fetch.
- **Verification:**
    - `tsc`, ESLint (0 errors), client build pass.
    - Agent drove headless Chrome over the DevTools protocol (a small Node script, no new dependencies) against the running client + server:
        - `+` shows the form; a blank submit keeps it open; cancel restores the `+` button.
        - Submitting `"  F3 e2e item  "` adds `"F3 e2e item"` at the top, the footer goes from Todo 3 to 4, and it survives a reload. `curl /items` shows it with a server `createdAt`.
        - No error banner and no console errors on load, so the aborted first request from StrictMode's double effect is ignored correctly.
        - With the API killed mid-session, adding shows "An error occurred while adding the item."
        - Screenshot confirms the 8px gap between input and buttons.
    - `db.json` was backed up and restored afterwards.
- **Notes:**
    - The aborted request skips both `setError` and `setIsLoading(false)`, otherwise in StrictMode the stale request would clear the loading flag of the live one.
    - The initial fetch now also rejects non-2xx responses and unexpected payloads (it used `as Item[]` before).
    - The form closes on submit before the POST finishes, since `onItemAdd` returns `void` and `Header` can't await it. A failed add shows the error banner but the typed text is lost.
    - `Input` can't autofocus without a props change, so you have to click into the field after pressing `+`.

### F4: Edit a todo item's label
- **Asked:** `/task F4`.
- **Agent proposed:**
    - Same pattern as F3: `ListItem`'s props are frozen and `onItemLabelEdit` receives the finished label, so the edit ↔ `Form` toggle is local view state in `ListItem`. Blank labels keep the form open; an unchanged label closes it without a request.
    - Fix the existing wiring bug in `ListItem`: the pencil called `onItemDelete` and the trash had no handler. Pencil now opens edit mode, trash calls `onItemDelete` (still `noop` in `App` until F6).
    - **Optimistic** update this time (F3 was pessimistic): the id already exists, so nothing from the server is needed, and a pessimistic edit would flash the old label after the form closes. A shared `updateItem(previous, changes)` in `useListItems` PATCHes `/items/:id`, replaces the item with the validated server copy on success, and restores only that item on failure. F5 can reuse it.
    - CSS: the edit form fills the row and the `Input` grows inside the `Form`.
- **My corrections / decisions:** approved as proposed.
- **Verification:**
    - `tsc`, ESLint (0 errors), client build pass. `prettier --check` still flags 8 CSS files that were already unformatted before this task (they were never edited, so the hook never ran on them). Candidate for a separate `chore:` commit.
    - Headless Chrome via the DevTools protocol against the running client + server: the pencil opens the form pre-filled with the label, a blank submit keeps it open, cancel restores the label, editing changes the label and it survives a reload.
    - Optimistic + rollback checked by pausing the request with the DevTools `Fetch` domain: the new label shows while the request is pending, and after failing it the old label comes back with "An error occurred while saving the item." The server still had the old label.
    - Screenshots of edit mode and the edited row. `db.json` backed up and restored.
- **Notes:**
    - **Wrong turn in the agent's first implementation:** it captured the rollback snapshot inside a `setItems` updater, which relies on React running the updater before the request fails. It switched to passing the rendered item in as the snapshot (`editItemLabel(item, label)`) before verifying.
    - **Wrong turn in verification:** the first E2E run clicked "the second button" in the row expecting the pencil, but the Radix `Checkbox` is also a `<button>`, so it clicked the (no-op) trash and every check silently saw no form. Caught from the identical before/after states and fixed by inspecting the DOM.
    - The first rollback check (API killed) couldn't show the optimistic state because the request to a dead port fails instantly. That's why the paused-request check was added.

### F5: Complete a todo item
- **Asked:** `/task F5`.
- **Agent proposed:**
    - `ListItem` already forwards the checkbox's new value through `onItemDoneToggle`, so no component change. `toggleItemDone(item, isDone)` reuses F4's optimistic `updateItem` with a `PATCH { isDone }`.
    - New problem: `isDone` affects the F7 order, and `updateItem` didn't re-sort. Proposed keeping `items` state unsorted and returning `useMemo(() => sortItems(items))` from the hook, so every path (load, add, edit, toggle, server reconcile, rollback) is sorted without each `setItems` remembering to. Alternative: call `sortItems` in all three `setItems` of `updateItem` (easy to miss one later).
    - Flagged that a checked item jumps straight into the "done" group (it's what F7 asks for) and offered to keep it in place until reload instead.
    - S1 interplay: F5 uses plain PATCH for both directions. S1 will switch the "done" direction to its endpoint and decide whether un-checking clears `finishedAt`.
- **My corrections / decisions:** approved as proposed, including the derived sorting and the immediate jump into the "done" group.
- **Verification:**
    - `tsc`, ESLint (0 errors), client build pass.
    - Headless Chrome via the DevTools protocol against the running client + server, with each row read as `[x] label` plus the footer text:
        - Checking "Parturient…" moves it into the done group, after the newer "Mattis…" item. Footer goes from Todo 3 / Done 1 to 2 / 2, and it survives a reload.
        - Un-checking puts it back at its creation-date position.
        - With the PATCH paused (DevTools `Fetch` domain), the item is already shown as done and moved, with updated counts. After failing it, position, checkbox and counts roll back and "An error occurred while updating the item." shows.
    - Re-ran the F3 script as a regression check for the sorting change: the new item still lands on top and survives a reload.
    - `db.json` backed up and restored.
- **Notes:**
    - Known and not handled: two quick toggles send two PATCHes. If the first fails and the second succeeds, the rollback restores the pre-first state over the newer one in the UI (the server is still right). Fixing it needs a per-item request counter.

### F6: Delete a todo item
- **Asked:** `/task F6`.
- **Agent proposed:**
    - The trash button was already wired to `onItemDelete` in F4, so only a hook function and `App` wiring are needed.
    - **Optimistic** delete, consistent with F4/F5: remove the row at once, re-insert on failure (the derived sort from F5 puts it back in place).
    - Treat a `404` as success, since the item is already gone on the server.
    - Leave the now-unused `utils/noop.ts` (provided scaffolding) and offer removing it as a `chore:`.
- **My corrections / decisions:**
    - **Pessimistic instead of optimistic:** the row stays until the server confirms. A delete is destructive, so the UI shouldn't claim the item is gone before the server agrees.
    - **Remove the unused `noop` util** in this pass (`utils/noop.ts` and `utils/index.ts`; nothing else imported them).
- **Verification:**
    - `tsc`, ESLint (0 errors), client build pass.
    - Headless Chrome via the DevTools protocol against the running client + server:
        - Deleting "Sem Amet Elit" removes it, footer goes from Todo 3 to 2, and it's still gone after a reload. `curl GET /items/1` returns 404.
        - With the DELETE paused (DevTools `Fetch` domain), the row is still shown, as intended for pessimistic. After failing it, the row stays and "An error occurred while deleting the item." shows.
        - 404 branch: deleted item 4 with `curl` behind the client's back, then clicked its trash. The row is removed with no error banner.
    - `db.json` backed up and restored.
- **Notes:**
    - `deleteItem` takes the `id` rather than the item, since pessimistic needs no rollback snapshot.
    - There's no pending indicator on the row while the request runs (`ListItem` has no prop for it). On localhost the request is near-instant.
    - A quick double click sends two DELETEs. The second gets a 404, which is treated as success, so it's harmless.

### S1: "Mark as done" endpoint
- **Asked:** `/task S1`.
- **Agent proposed:**
    - Server: `POST /items/:id/done`, registered before the json-server router. It uses `router.db` (lowdb) to set `isDone: true` (the spec says `done`, but the data uses `isDone`) and `finishedAt: Date.now()`, and returns the item. Unknown or non-numeric ids return `404`.
    - POST because it's an action and isn't idempotent. Alternative: `PATCH /items/:id/done` (a PATCH would be expected to take a body). Following the spec literally, calling it on an already-done item resets `finishedAt`. Alternative: keep the original.
    - Client: `Item` gets an optional `finishedAt` (validated by `isItem`; older items don't have it). `updateItem` takes an optional request (method, path, body), defaulting to PATCH. Checking goes through the new endpoint; unchecking is `PATCH { isDone: false, finishedAt: null }`, so a todo item doesn't keep a stale finish time. `finishedAt` isn't displayed (not asked, and `ListItem`'s props are frozen).
    - Documented the endpoint in `server/README.md`.
- **My corrections / decisions:** approved as proposed.
- **Verification:**
    - `pnpm -C server lint`, client `tsc`, ESLint and build pass.
    - `curl`: `POST /items/2/done` returns 200 with `isDone: true` and a current `finishedAt`, and `GET` shows it saved. `/items/999/done` and `/items/abc/done` return 404. Regression: plain `POST /items` still gets `createdAt` (201), and `PATCH` still works.
    - Headless Chrome with request logging (DevTools `Network` domain): checking sends `POST /items/2/done`, the server's `finishedAt` falls within the test window, and the change survives a reload. Unchecking sends `PATCH /items/2 {"isDone":false,"finishedAt":null}`. With `POST /items/4/done` paused and then failed, the optimistic move and counts roll back with the error banner, and the server item is untouched.
    - Re-ran the F4 script as a regression check for the `updateItem` change: edit, reload and rollback still work.
    - `db.json` backed up and restored.
- **Notes:**
    - Gotcha found while testing: json-server keeps the db in memory, so restoring `db.json` on disk while the server is running isn't enough (the next write puts the stale in-memory state back). The agent restarted the server before the browser run.
    - Changed the order from the plan: `request` is the last parameter of `updateItem`, after `errorMessage`, so it can have a default.

### B1: `List` content alignment
- **Asked:** `/task B1`.
- **Agent proposed:**
    - Root cause: `Layout` is a column flexbox with `justify-content: space-between` (added in the B2 commit `3cc1489` to pin the footer). With header, list and footer as children, the leftover height is split evenly, so a non-empty list floats in the vertical middle of the card. An empty list hides the problem, hence "non-empty" in the task. `List` and `ListItem` themselves were checked and are fine.
    - CSS-only fix: drop `space-between`, add `gap: 15px` to `Layout`, and change the footer's `margin-top: 15px` to `margin-top: auto`. The footer stays at the bottom (B2), and the gap keeps at least 15px above its border when the card is full.
    - Rejected: `flex: 1` on `List` (would push `Loading`/`Error`, which come after it, down to the footer), and `margin-top: auto` without a gap (the last item of a long list would touch the footer border).
- **My corrections / decisions:** approved as proposed.
- **Verification:**
    - `tsc` and client build pass.
    - Before/after headless-Chrome screenshots of all five built `Layout` stories, plus the running app: the list now sits under the header, Empty still has the footer at the bottom, ManyItems keeps 15px above the footer, and Loading/Error sit under the header.
- **Notes:**
    - Behaviour change: "Loading…" used to be vertically centred in the empty card, and now it sits under the header like the list.
    - **Wrong turn in verification:** the agent's screenshot script started the static server as `cd dir && python3 -m http.server &` and stopped it with `kill $!`, which only killed the subshell. The "after" screenshots were silently served by the still-running "before" build. It noticed from the `kill` error, killed the stale server, switched to `http.server -d dir`, and retook the screenshots.

### SB3: `ListItem` hover story
- **Asked:** "Do SB3" (without `/task`). The agent still followed the workflow but skipped a written plan, because there was one real decision to make, and asked it as a question instead.
- **Agent proposed:**
    - A real CSS `:hover` can't be triggered from a story (play-function hover events don't apply `:hover`), so there are two ways to show the hovered state:
        - **Option A:** `storybook-addon-pseudo-states`, pinned at `9.0.14` to match the installed Storybook. It rewrites the real `.item:hover .controls` rule from `ListItem.module.css`, so the story shows UI3's actual CSS.
        - **Option B:** no new dependency, using a story-only CSS override on the hashed CSS-module class. It duplicates the rule and doesn't test it.
    - Recommended A.
- **My corrections / decisions:** chose A. I approved the `pnpm add -D` through the permission prompt.
- **Verification:**
    - `tsc`, ESLint (incl. `.storybook`), Storybook build pass. The build lists `list-item--hovered` and `list-item--hover-comparison`.
    - Headless-Chrome screenshots: `ToDo` shows no actions, `Hovered` shows them, and `HoverComparison` shows both side by side.
    - Real hover in `HoverComparison`, checked by moving the mouse through DevTools (`Input.dispatchMouseEvent`): action opacity on the top row is 0, then 1 with the mouse on the label, then back to 0 when it leaves. The forced row stays at 1 throughout.
- **Notes:**
    - `pseudo: { hover: true }` would mark *every* element as hovered (the buttons and checkbox would show their hover colours too). The stories instead target only the row (`[data-hovered] > div`), which is what a mouse resting on the label looks like.
    - The session dropped during the install (connection issue). After resuming, the agent checked `git status` to see what had been done before continuing.
    - Added the addon convention to `AGENTS.md`.
