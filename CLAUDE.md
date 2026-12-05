# CLAUDE.md

All project rules, commands and conventions live in `AGENTS.md` (shared with other agents such as Codex):

@AGENTS.md

## Claude Code specifics

- Use `/task <ID>` (e.g. `/task F3`) to work on an assignment task. It runs plan → implement → verify → document → commit.
- **Plan before code**: for any task touching more than one file, present a short plan and wait for approval before editing.
- PostToolUse hooks run on every edit:
    - `.claude/hooks/format.sh` runs Prettier on `ts/tsx/js/css/json` files anywhere in the repo, so don't run a separate formatting pass.
    - `.claude/hooks/lint.sh` runs ESLint on `ts/tsx/js` files in `client/**` and `server/**`. Errors are sent back to you and must be fixed before moving on. Warnings are only reported.
- `git commit` and `git push` require the user's approval (see `.claude/settings.json`). Propose the commit message, don't bypass this.
- For UI tasks, verify in the browser (client on Vite's port, server on `:3000`) or in Storybook (`:6006`) before calling the task done.
- Keep one task per session where practical (`/clear` between unrelated tasks).
