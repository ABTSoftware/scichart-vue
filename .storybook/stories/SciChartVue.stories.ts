import { h } from "vue";
import type { Component, ConcreteComponent } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { SciChartVue } from "scichart-vue";
import ChartWithInitFunctionExample from "./DocExamples/ChartWithInitFunction.vue";
import ChartWithInitFunctionSource from "./DocExamples/ChartWithInitFunction.vue?raw";
import ChartWithConfigExample from "./DocExamples/ChartWithConfig.vue";
import ChartWithConfigSource from "./DocExamples/ChartWithConfig.vue?raw";
import ChartWithFallbackExample from "./DocExamples/ChartWithFallback.vue";
import ChartWithFallbackSource from "./DocExamples/ChartWithFallback.vue?raw";
import ChartWithInitCallbackExample from "./DocExamples/ChartWithInitCallback.vue";
import ChartWithInitCallbackSource from "./DocExamples/ChartWithInitCallback.vue?raw";
import ChartWithNestedComponentsExample from "./DocExamples/ChartWithNestedComponents.vue";
import ChartWithNestedComponentsSource from "./DocExamples/ChartWithNestedComponents.vue?raw";
import ChartWith3dSurfaceExample from "./DocExamples/ChartWith3dSurface.vue";
import ChartWith3dSurfaceSource from "./DocExamples/ChartWith3dSurface.vue?raw";
import ChartWithPieSurfaceExample from "./DocExamples/ChartWithPieSurface.vue";
import ChartWithPieSurfaceSource from "./DocExamples/ChartWithPieSurface.vue?raw";
import ChartWrapperStylingExample from "./DocExamples/ChartWrapperStyling.vue";
import ChartWrapperStylingSource from "./DocExamples/ChartWrapperStyling.vue?raw";

/** Renders a DocExample and shows its source in the docs */
const example = (component: Component, code: string): Story => ({
    parameters: { docs: { source: { language: "html", code } } },
    render: () => ({ render: () => h(component) })
});

const meta: Meta = {
    title: "Example/SciChartVue",
    // the generic component types do not fit Meta<typeof component>; the examples render it themselves
    component: SciChartVue as unknown as ConcreteComponent,
    parameters: { layout: "centered" },
    tags: ["autodocs"]
};

export default meta;
type Story = StoryObj;

/** An initialization function passed via `initChart` defines the chart creation logic explicitly. */
export const ChartWithInitFunction: Story = example(ChartWithInitFunctionExample, ChartWithInitFunctionSource);

/** `SciChartDeclarative` creates a chart from a Builder API definition passed via `config`; a JSON string works too. */
export const ChartWithConfig: Story = example(ChartWithConfigExample, ChartWithConfigSource);

/** The `#fallback` slot is shown while the initialization is in progress; without it the chart shows a default one. */
export const ChartWithFallback: Story = example(ChartWithFallbackExample, ChartWithFallbackSource);

/** `onInit` (or `@init`) runs once the chart is initialized and may return a cleanup that runs on unmount. */
export const ChartWithInitCallback: Story = example(ChartWithInitCallbackExample, ChartWithInitCallbackSource);

/** The default slot renders only after init; `useSciChartSurface()` gives it the init result. */
export const ChartWithNestedComponents: Story = example(
    ChartWithNestedComponentsExample,
    ChartWithNestedComponentsSource
);

/** Any surface type works: the init function resolves to `{ sciChartSurface }` with a 3D surface. */
export const ChartWith3dSurface: Story = example(ChartWith3dSurfaceExample, ChartWith3dSurfaceSource);

/** A pie surface. */
export const ChartWithPieSurface: Story = example(ChartWithPieSurfaceExample, ChartWithPieSurfaceSource);

/** Attributes fall through to the outer div; `innerContainerProps` style the inner container. */
export const ChartWrapperStyling: Story = example(ChartWrapperStylingExample, ChartWrapperStylingSource);
