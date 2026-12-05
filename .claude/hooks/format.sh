#!/usr/bin/env bash
# PostToolUse hook: run Prettier on the file Claude just edited/wrote.
# Receives the tool call as JSON on stdin. Never blocks the agent (always exits 0).

file_path=$(jq -r '.tool_input.file_path // empty')
[ -z "$file_path" ] && exit 0
[ -f "$file_path" ] || exit 0

case "$file_path" in
    *.ts | *.tsx | *.js | *.cjs | *.mjs | *.css | *.json) ;;
    *) exit 0 ;;
esac

case "$file_path" in
    */node_modules/* | */dist/* | */storybook-static/* | *pnpm-lock.yaml) exit 0 ;;
esac

prettier="$CLAUDE_PROJECT_DIR/client/node_modules/.bin/prettier"
[ -x "$prettier" ] || exit 0

"$prettier" --write --log-level warn "$file_path" >&2 || true
exit 0
