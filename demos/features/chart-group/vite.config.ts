import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

/**
 * The memory-leak test's demo (tests/memory-leak.spec.ts). It compiles the library from src/, so it needs no
 * library build, and it resolves vue and scichart from the repo's own node_modules, so it needs no install.
 * Run it with `npm run demo:chart-group` from the repo root. The wasm files are served from the installed
 * scichart package at "/", the "/scichart.wasm" default scichart-vue applies.
 */
export default defineConfig({
    root: fileURLToPath(new URL(".", import.meta.url)),
    plugins: [vue()],
    publicDir: fileURLToPath(new URL("../../../node_modules/scichart/_wasm", import.meta.url)),
    resolve: {
        alias: { "scichart-vue": fileURLToPath(new URL("../../../src/index.ts", import.meta.url)) }
    }
});
