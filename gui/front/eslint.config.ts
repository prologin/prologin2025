import * as typescriptParser from "@typescript-eslint/parser";

export default [
  {
    files: ["src/**/*.ts", "eslint.config.ts", "vite.config.ts"],
    languageOptions: {
      parser: typescriptParser,
    },
    rules: {
      "array-bracket-spacing": "error",
      "camelcase": "error",
      "comma-dangle": ["error", "always-multiline"],
      "comma-spacing": "error",
      "eqeqeq": ["error", "always", { "null": "ignore" }],
      "keyword-spacing": "error",
      "no-constant-binary-expression": "error",
      "no-dupe-keys": "error",
      "no-duplicate-case": "error",
      "no-duplicate-imports": "error",
      "no-invalid-regexp": "error",
      "no-obj-calls": "error",
      "no-unused-vars": ["warn", {
            "args": "all",
            "argsIgnorePattern": "^_",
            "reportUsedIgnorePattern": true,
            "vars": "all",
            "varsIgnorePattern": "^_$",
      }],
      "object-curly-spacing": ["error", "always"],
      "prefer-const": "error",
      "quotes": ["error", "double"],
      "semi": ["error", "always"],
      "semi-spacing": "error",
      "sort-imports": "error",
      "sort-keys": "warn",
      "space-before-blocks": "error",
      "space-before-function-paren": ["error", {
        "anonymous": "always",
        "asyncArrow": "always",
        "named": "never",
      }],
      "space-in-parens": ["error", "never"],
      "switch-colon-spacing": "error",
    },
  },
];
