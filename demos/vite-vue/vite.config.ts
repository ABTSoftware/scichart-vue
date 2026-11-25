import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

/**
 * Vite configuration for the client-only SciChart.js demo.
 *
 * `scichart-vue` is consumed as `"file:../../lib"`, so npm puts a symlink at node_modules/scichart-vue -> ../../lib.
 * Vite resolves symlinks to their real path, so the wrapper's own bare imports (`vue`, `scichart`) would be
 * resolved from the repo checkout, which has its own dev copies of both: two Vue runtimes (inject/provide stop
 * working across them) and two SciChart engines. `dedupe` resolves them from this app instead. An app installing
 * scichart-vue from npm needs none of this.
 */
export default defineConfig({
    plugins: [vue()],
    resolve: {
        dedupe: ["vue", "scichart"]
    },
    server: {
        // the symlinked package lives outside this folder; only needed when the repo has no .git to detect
        fs: { allow: ["../.."] }
    }
});
