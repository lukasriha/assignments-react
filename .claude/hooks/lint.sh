#!/usr/bin/env bash
# PostToolUse hook: run ESLint on the file Claude just edited/wrote (client/** or server/**).
# - Lint errors   -> exit 2, ESLint output goes to stderr and is fed back to Claude to fix.
# - Warnings only -> exit 0 (reported, not blocking).
# - Anything else (not a lintable file, ESLint missing) -> exit 0 silently.

file_path=$(jq -r '.tool_input.file_path // empty')
[ -z "$file_path" ] && exit 0
[ -f "$file_path" ] || exit 0

case "$file_path" in
    *.ts | *.tsx | *.js | *.cjs | *.mjs) ;;
    *) exit 0 ;;
esac

case "$file_path" in
    */node_modules/* | */dist/* | */storybook-static/*) exit 0 ;;
    "$CLAUDE_PROJECT_DIR"/client/*) pkg_dir="$CLAUDE_PROJECT_DIR/client" ;;
    "$CLAUDE_PROJECT_DIR"/server/*) pkg_dir="$CLAUDE_PROJECT_DIR/server" ;;
    *) exit 0 ;;
esac

eslint="$pkg_dir/node_modules/.bin/eslint"
if [ ! -x "$eslint" ]; then
    echo "lint hook: ESLint not installed in ${pkg_dir#"$CLAUDE_PROJECT_DIR"/} (run pnpm install)" >&2
    exit 0
fi

# Run from the package dir so ESLint 9 picks up that package's eslint.config.*
output=$(cd "$pkg_dir" && "$eslint" --no-warn-ignored "$file_path" 2>&1)
status=$?

case $status in
    0)
        [ -n "$output" ] && echo "$output" >&2 # warnings
        exit 0
        ;;
    1)
        echo "ESLint errors in ${file_path#"$CLAUDE_PROJECT_DIR"/} — fix them:" >&2
        echo "$output" >&2
        exit 2
        ;;
    *)
        # ESLint itself crashed (bad config, missing plugin) — surface it but don't block.
        echo "lint hook: ESLint failed to run:" >&2
        echo "$output" >&2
        exit 0
        ;;
esac
