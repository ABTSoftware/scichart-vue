import { h } from "vue";
import type { Component, ConcreteComponent } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { SciChartNestedOverview } from "scichart-vue";
import NestedOverviewBasicExample from "./DocExamples/NestedOverviewBasic.vue";
import NestedOverviewBasicSource from "./DocExamples/NestedOverviewBasic.vue?raw";

/** Renders a DocExample and shows its source in the docs */
const example = (component: Component, code: string): Story => ({
    parameters: { docs: { source: { language: "html", code } } },
    render: () => ({ render: () => h(component) })
});

const meta: Meta = {
    title: "Example/SciChartOverview",
    // the generic component types do not fit Meta<typeof component>; the examples render it themselves
    component: SciChartNestedOverview as unknown as ConcreteComponent,
    parameters: { layout: "centered" },
    tags: ["autodocs"]
};

export default meta;
type Story = StoryObj;

/** SciChartNestedOverview creates an overview for the parent chart. */
export const BasicNestedOverview: Story = example(NestedOverviewBasicExample, NestedOverviewBasicSource);
