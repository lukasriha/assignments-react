// ESLint 9 flat config, migrated from the legacy `.eslintrc.cjs` (which ESLint 9 no longer reads).
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import storybook from "eslint-plugin-storybook";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default tseslint.config(
    { ignores: ["dist", "storybook-static", "node_modules"] },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    ...storybook.configs["flat/recommended"],
    {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
            globals: { ...globals.browser },
        },
        rules: {
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/no-unused-vars": ["warn", { ignoreRestSiblings: true }],
            "no-debugger": "warn",
            "no-console": ["warn", { allow: ["warn", "error"] }],
        },
    },
    prettier
);
