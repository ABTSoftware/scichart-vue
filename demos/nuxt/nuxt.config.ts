/**
 * Nuxt with server-side rendering (the default). The chart components render their markup on the server and create
 * the charts only in the browser, on mount, so no page needs <ClientOnly> or a client-only plugin.
 *
 * The wasm files are copied into public/ by scripts/copy-wasm.mjs and served at "/", the default wasmUrl scichart-vue
 * applies.
 */
export default defineNuxtConfig({
    compatibilityDate: "2026-11-01",
    devtools: { enabled: false },
    vite: {
        resolve: {
            // scichart-vue is linked from ../../lib, whose real path resolves bare imports from the repo checkout:
            // dedupe makes vue and scichart resolve from this app. Not needed with a package installed from npm.
            dedupe: ["vue", "scichart"]
        },
        server: { fs: { allow: ["../.."] } }
    },
    // the linked package is bundled into the server build like any other Vue component library
    build: { transpile: ["scichart-vue"] }
});
