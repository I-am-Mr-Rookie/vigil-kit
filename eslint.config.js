import js from "@eslint/js";
import tseslint from "typescript-eslint";

const banned = [
  { selector: "TSAsExpression > TSAsExpression > TSUnknownKeyword", message: "`as unknown as` is banned." },
  { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: "Use the injected Clock." },
];

export default tseslint.config(
  { ignores: ["**/dist/**", "**/node_modules/**", ".worktrees/**", "tools/**/*.mjs", "docs/**/*.mjs", "scripts/**/*.mjs"] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/ban-ts-comment": "error",
      "no-restricted-syntax": ["error", ...banned],
      "no-restricted-properties": [
        "error",
        { object: "Date", property: "now", message: "Use the injected Clock." },
        { object: "Math", property: "random", message: "Use the injected IdSource." },
      ],
    },
  },
  {
    files: ["skeleton/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["**/apps/**", "@vigil/witching-hour*", "@vigil/dengue-vigil*"] }],
    },
  },
  {
    files: ["apps/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: ["**/skeleton/**", "@vigil/core/src/*", "**/apps/**", "@vigil/witching-hour*", "@vigil/dengue-vigil*"] },
      ],
    },
  },
);