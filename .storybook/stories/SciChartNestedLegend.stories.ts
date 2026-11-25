import { h } from "vue";
import type { Component, ConcreteComponent } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { SciChartNestedLegend } from "scichart-vue";
import NestedLegendBasicExample from "./DocExamples/NestedLegendBasic.vue";
import NestedLegendBasicSource from "./DocExamples/NestedLegendBasic.vue?raw";

/** Renders a DocExample and shows its source in the docs */
const example = (component: Component, code: string): Story => ({
    parameters: { docs: { source: { language: "html", code } } },
    render: () => ({ render: () => h(component) })
});

const meta: Meta = {
    title: "Example/SciChartNestedLegend",
    // the generic component types do not fit Meta<typeof component>; the examples render it themselves
    component: SciChartNestedLegend as unknown as ConcreteComponent,
    parameters: { layout: "centered" },
    tags: ["autodocs"]
};

export default meta;
type Story = StoryObj;

/** Experimental: SciChartNestedLegend places the parent chart's legend in its own div. */
export const BasicNestedLegend: Story = example(NestedLegendBasicExample, NestedLegendBasicSource);
