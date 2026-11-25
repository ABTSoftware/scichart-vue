import type { Preview } from "@storybook/vue3-vite";
import { SciChartSurface } from "scichart";

// The docs are deployed under /scichart-vue/, where the library's root-absolute default
// "/scichart.wasm" does not exist; the wasm files sit next to iframe.html
SciChartSurface.configure({ wasmUrl: "scichart.wasm" });

const preview: Preview = {
    parameters: {
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i
            }
        },
        docs: {
            toc: true
        }
    }
};

export default preview;
