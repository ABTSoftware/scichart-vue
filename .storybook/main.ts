import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/vue3-vite";

const config: StorybookConfig = {
    stories: ["./stories/SciChartVue.stories.ts", "./stories/**/*.stories.ts"],

    addons: ["@storybook/addon-docs"],

    // the whole _wasm directory, not a single file: the core picks a variant per browser and
    // fetches side modules (charting3d) relative to it, matching what the README tells consumers
    staticDirs: ["./public", { from: "../node_modules/scichart/_wasm", to: "/" }],

    framework: {
        name: "@storybook/vue3-vite",
        options: { docgen: false }
    },

    // the stories import "scichart-vue" and get the sources, so no library build is needed
    async viteFinal(viteConfig) {
        const { mergeConfig } = await import("vite");

        return mergeConfig(viteConfig, {
            resolve: {
                alias: { "scichart-vue": fileURLToPath(new URL("../src/index.ts", import.meta.url)) }
            }
        });
    }
};

export default config;
