import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

export default tseslint.config(
    // ── Global ignores ─────────────────────────────────────
    {
        ignores: ["dist/", "node_modules/", "**/*.js"],
    },

    // ── Base JS recommended rules ──────────────────────────
    eslint.configs.recommended,

    // ── TypeScript strict + stylistic rules ────────────────
    ...tseslint.configs.recommendedTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,

    // ── TypeScript parser options ──────────────────────────
    {
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },

    // ── Project-specific rule overrides ─────────────────────
    {
        rules: {
            // ── Errors ──
            "no-console": "warn",
            "no-debugger": "error",

            // ── TypeScript ──
            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                    caughtErrorsIgnorePattern: "^_",
                },
            ],
            "@typescript-eslint/explicit-function-return-type": "off",
            "@typescript-eslint/no-explicit-any": "warn",
            "@typescript-eslint/consistent-type-imports": [
                "warn",
                { prefer: "no-type-imports" },
            ],
            "@typescript-eslint/no-floating-promises": "error",
            "@typescript-eslint/no-misused-promises": [
                "error",
                { checksVoidReturn: { arguments: false } },
            ],
            "@typescript-eslint/require-await": "warn",

            // ── Best practices ──
            eqeqeq: ["error", "always"],
            curly: ["error", "multi-line"],
            "prefer-const": "error",
            "no-var": "error",
            "no-throw-literal": "error",
        },
    },

    // ── Tests: node:test's test() returns a promise the runner tracks ──
    {
        files: ["src/**/*.test.ts"],
        rules: {
            "@typescript-eslint/no-floating-promises": "off",
            "@typescript-eslint/no-non-null-assertion": "off",
        },
    },

    // ── Disable formatting rules (handled by Prettier) ─────
    eslintConfigPrettier
);
