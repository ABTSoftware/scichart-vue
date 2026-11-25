import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

const srcDir = resolve(import.meta.dirname, "src");

/**
 * Library build: ESM only (ADR 0005), one output file per source module (preserveModules), so the
 * `./*` deep imports in the export map and the narrowed `sideEffects` work as in scichart-react.
 * Every top-level module in src/ is an entry; the components live in src/components/ and are
 * reached through their one-line entry modules. Declarations come from `vue-tsc -p tsconfig.build.json`.
 */
const entries = Object.fromEntries(
    readdirSync(srcDir)
        .filter(fileName => fileName.endsWith(".ts"))
        .map(fileName => [fileName.replace(/\.ts$/, ""), resolve(srcDir, fileName)])
);

export default defineConfig({
    plugins: [vue()],
    build: {
        outDir: "lib",
        emptyOutDir: true,
        target: "es2020",
        minify: false,
        sourcemap: false,
        lib: {
            entry: entries,
            formats: ["es"]
        },
        rollupOptions: {
            // every bare import is a dependency of the consumer: vue, scichart and its deep imports
            external: id =>
                !id.startsWith(".") && !id.startsWith("/") && !id.startsWith("\0") && !/^[A-Za-z]:/.test(id),
            output: {
                preserveModules: true,
                preserveModulesRoot: "src",
                // an SFC compiles to its module (components/X.js) plus its script block, an internal module that
                // gets a readable name instead of plugin-vue's virtual id
                entryFileNames: chunk =>
                    `${chunk.name.replace(/\.vue_vue_type_script_setup_true_lang$/, ".setup").replace(/\.vue$/, "")}.js`
            }
        }
    }
});
