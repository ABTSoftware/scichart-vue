import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import storybook from "eslint-plugin-storybook";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
    {
        ignores: [
            "lib/**",
            "storybook-static/**",
            "demos/**/node_modules/**",
            "demos/**/dist/**",
            "demos/**/.nuxt/**",
            "demos/**/.output/**",
            "playwright-report/**",
            "test-results/**"
        ]
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    ...pluginVue.configs["flat/recommended"],
    ...storybook.configs["flat/recommended"],
    {
        files: ["**/*.vue"],
        languageOptions: { parserOptions: { parser: tseslint.parser } }
    },
    {
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: { ...globals.browser, ...globals.node }
        },
        rules: {
            // the public types mirror scichart-react's, where error and init-result payloads are `any`
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
            // formatting is Prettier's job
            "vue/html-indent": "off",
            "vue/max-attributes-per-line": "off",
            "vue/singleline-html-element-content-newline": "off",
            "vue/multiline-html-element-content-newline": "off",
            "vue/html-self-closing": "off",
            "vue/html-closing-bracket-newline": "off",
            "vue/first-attribute-linebreak": "off",
            // story and demo components are one-word on purpose (App, Child)
            "vue/multi-word-component-names": "off",
            // the library code never logs, except the memory debug wrapper, whose purpose is to
            "no-console": ["error", { allow: ["warn", "error"] }]
        }
    },
    {
        files: [".storybook/**", "demos/**", "tests/**", "scripts/**", "src/components/SciChartMemoryDebugWrapper.vue"],
        rules: { "no-console": "off" }
    }
);
