---
name: task
description: Work on one assignment task from README.md by its ID (e.g. B1, F3, UI2, SB1, S1). Plans, implements, verifies, documents and commits.
argument-hint: <TASK-ID>
disable-model-invocation: true
---

# /task $ARGUMENTS

You are working on assignment task **$ARGUMENTS**. Follow these steps in order and do not skip any.

## 1. Understand

- Find `$ARGUMENTS` in `README.md` and quote its requirements back verbatim. If the ID doesn't exist, stop and say so.
- If it's already ticked (`- [x]`), say so and ask whether to revisit it.
- Read every file the task touches, plus related tasks it depends on or affects (e.g. F3–F6 share mutation logic, S1 affects F5).
- Re-check the hard rules in `AGENTS.md` that apply (props API frozen, no component libraries, no Tailwind, presentational components).

## 2. Plan and stop for approval

Present a short plan:
- the files to change and why
- the approach, with any alternatives you considered (one line each) and which you recommend
- edge cases (loading/error states, empty input, failed request, rollback on optimistic updates, …)
- how you will verify it

**Wait for the user's approval or corrections before editing.** Record any correction the user makes, because it goes into the process log.

## 3. Implement

- Make the smallest change that fully satisfies the task. Don't mix in unrelated refactors. Mention any you notice and suggest them as separate tasks.
- Prettier runs automatically via hook.

## 4. Verify

- `pnpm -C client exec tsc --noEmit` and `pnpm -C client build`. Don't introduce new type errors (see the known pre-existing ones in `AGENTS.md`).
- Behaviour:
    - Server/API tasks: start `pnpm -C server dev` if it isn't running and exercise the endpoint with `curl`.
    - Client tasks: check the flow end-to-end against the running server. Make sure persistence works by reloading and seeing that the change survived.
    - Visual/story tasks: check in the app or Storybook. If you can't view it yourself, give the user exact steps to check it.
- Report what you verified and how, and what you could not verify.

## 5. Document

- Tick the task in `README.md` if it's fully done.
- Append an entry to `docs/AI_PROCESS.md` under "Task log" using the template there. Be honest: include wrong turns and the user's corrections.

## 6. Commit

- Show `git status` and a summary of the diff.
- Propose a commit message that starts with `$ARGUMENTS: ` (imperative, lowercase after the ID, ≤ 72 chars). If the work naturally splits into several atomic commits, propose the split.
- Commit only after the user approves. The permission prompt is that approval, so don't try to bypass it. Never push.
