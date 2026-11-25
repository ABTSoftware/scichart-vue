import { h } from "vue";
import type { Component, ConcreteComponent } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ChartGroupLoader } from "scichart-vue";
import ChartGroupLoaderBasicExample from "./DocExamples/ChartGroupLoaderBasic.vue";
import ChartGroupLoaderBasicSource from "./DocExamples/ChartGroupLoaderBasic.vue?raw";
import ChartGroupLoaderCustomExample from "./DocExamples/ChartGroupLoaderCustom.vue";
import ChartGroupLoaderCustomSource from "./DocExamples/ChartGroupLoaderCustom.vue?raw";

/** Renders a DocExample and shows its source in the docs */
const example = (component: Component, code: string): Story => ({
    parameters: { docs: { source: { language: "html", code } } },
    render: () => ({ render: () => h(component) })
});

const meta: Meta = {
    title: "Example/ChartGroupLoader",
    // the generic component types do not fit Meta<typeof component>; the examples render it themselves
    component: ChartGroupLoader as unknown as ConcreteComponent,
    parameters: { layout: "centered" },
    tags: ["autodocs"]
};

export default meta;
type Story = StoryObj;

/** ChartGroupLoader shows one shared fallback until every chart inside it is initialized. */
export const BasicChartGroupLoader: Story = example(ChartGroupLoaderBasicExample, ChartGroupLoaderBasicSource);

/** A custom `#fallback` slot, switched to an error message by `onInitError`. */
export const CustomChartGroupLoader: Story = example(ChartGroupLoaderCustomExample, ChartGroupLoaderCustomSource);
