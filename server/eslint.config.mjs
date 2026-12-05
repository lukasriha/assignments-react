// ESLint 9 flat config for the json-server API (CommonJS, Node).
import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default [
    { ignores: ["node_modules"] },
    js.configs.recommended,
    {
        files: ["**/*.js"],
        languageOptions: {
            sourceType: "commonjs",
            globals: { ...globals.node },
        },
        rules: {
            "no-unused-vars": ["warn", { ignoreRestSiblings: true, argsIgnorePattern: "^_" }],
        },
    },
    prettier,
];
