# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, etc.) working in this repository.
This is an interview assignment: the task list lives in `README.md` (task IDs like `B1`, `F3`, `UI2`, `SB1`, `S1`).
Read the relevant task in `README.md` and `client/README.md` before changing anything.

## Project layout

- pnpm workspace with two packages:
    - `client/` — React 19 + TypeScript + Vite, CSS Modules, Storybook 9 (CSF3).
    - `server/` — `json-server` 0.17 (`server.js`, data in `db.json`), runs on `http://localhost:3000`, resource `/items`.
- `client/src/components/` — provided **pure/presentational** UI components (+ `*.module.css`, stories in `stories/`).
- `client/src/hooks/` — data fetching / state hooks (e.g. `useListItems`).
- `client/src/constants/` — API base URL and endpoints.
- `docs/AI_PROCESS.md` — log of how AI agents were used on this assignment (must be kept up to date).

## Hard rules (from the assignment — never violate)

1. **Do not modify the API (props) of the provided components.** Change internals/styles only.
2. **No component libraries** (MUI, Chakra, Radix Themes, …). Existing deps (`@radix-ui/react-checkbox`, `@radix-ui/react-icons`, `@radix-ui/colors`) are fine.
3. **No Tailwind CSS.** Use CSS Modules (`*.module.css`) like the existing components.
4. Provided UI components stay presentational. Data fetching, mutations and state belong in hooks / container components, not in the UI components.
5. All data changes (add, edit, toggle, delete, mark done) must be persisted via the server API.
6. Do not change the server's existing behaviour except where a task requires it (S1: custom "mark as done" endpoint that sets `isDone` to `true` and `finishedAt` to the current time. Items in `db.json` use `isDone`, `createdAt` as epoch ms, and `id`).

## Commands

Run from the repo root (`-C client` = run in the client package):

| Purpose | Command |
| --- | --- |
| Install | `pnpm install` |
| API server | `pnpm -C server dev` |
| Client dev server | `pnpm -C client dev` |
| Storybook | `pnpm -C client dev:storybook` |
| Typecheck | `pnpm -C client exec tsc --noEmit` |
| Build | `pnpm -C client build` |
| Format | `pnpm -C client format` |
| Lint (client) | `pnpm -C client lint` |
| Lint (server) | `pnpm -C server lint` |

ESLint 9 flat configs: `client/eslint.config.js` (TS, React, Storybook) and `server/eslint.config.mjs` (Node, CommonJS). Both end with `eslint-config-prettier`, so ESLint doesn't fight Prettier.

### Storybook 9 conventions

- Import story types from the framework package: `import type { Meta, StoryObj } from "@storybook/react-vite"`, not `@storybook/react` (lint error `storybook/no-renderer-packages`).
- Actions come from core: `import { action } from "storybook/actions"`. `@storybook/addon-actions` is an empty v9 stub.
- Use `satisfies Meta<typeof X>` and `StoryObj<typeof meta>` so story args are type-checked against the component's props.
- Autodocs is not enabled (it would need `@storybook/addon-docs`).
- Hover/focus states are shown with `storybook-addon-pseudo-states` (`parameters: { pseudo: { hover: [selector] } }`). A real `:hover` can't be triggered from a story or play function.

## Code conventions

- Prettier config at the root: 4-space indent, double quotes, semicolons, `printWidth: 120`, `trailingComma: es5`.
- TypeScript strict. Avoid `any` and unchecked casts. Validate or type API responses properly.
- Function components with named exports (`export const Foo = () => …`), matching existing code.
- One CSS Module per component, colors from `@radix-ui/colors` / existing CSS variables.
- Keep logic that's easy to unit test (sorting, counting) in pure functions.
- Clean up side effects (e.g. abort in-flight `fetch` with `AbortController` on unmount).

## Git workflow

- **Atomic commits**: one logical change per commit, ideally one task per commit.
- Commit messages **must start with the task ID** when the commit solves (fully or partly) a task: `F3: add todo item via header form`.
  Non-task commits use conventional prefixes: `chore: …`, `fix: …`, `docs: …`.
- Before committing, run: format → lint (client and server, whichever changed) → typecheck → build. Don't commit with new type errors.
- When a task is complete, tick its checkbox in `README.md` (`- [ ]` → `- [x]`) in the same commit.
- Never push or rewrite history unless explicitly asked.

## Definition of done for a task

1. The task's requirements from `README.md` are met, and the hard rules above are respected.
2. Typecheck and build pass, and the code is formatted.
3. The behaviour has been verified in the running app (client + server) and/or Storybook for visual tasks.
4. A short entry has been added to `docs/AI_PROCESS.md` covering what was asked, what the agent proposed, what the human corrected or decided, and how it was verified.
5. Non-obvious decisions are documented (code comment or `docs/AI_PROCESS.md`).
