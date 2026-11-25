import { createApp, h } from "vue";
import { SciChartMemoryDebugWrapper } from "scichart-vue";
import App from "./App.vue";

// the debug wrapper enables SciChart's memory debug mode and adds a checkbox that mounts and unmounts the App
createApp({ render: () => h(SciChartMemoryDebugWrapper, null, { default: () => h(App) }) }).mount("#app");
