import { h } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3-vite";
import LoggedChart from "./lifecycle/LoggedChart.vue";
import LoggedGroup from "./lifecycle/LoggedGroup.vue";

/**
 * Stories for tests/lifecycle-callbacks.spec.ts. Each lifecycle step is logged to `window.lifecycleLog`,
 * with whether the fallback and the children were in the DOM at that moment
 */
const meta = {
    title: "Tests/LifecycleCallbacks",
    component: LoggedChart,
    // hidden from the sidebar and the docs; tests/visual.spec.ts skips "test-only" stories
    tags: ["!dev", "!autodocs", "test-only"]
} satisfies Meta<typeof LoggedChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = { args: {} };

/** the callbacks bound as listeners: `@init` sets the `onInit` prop, so cleanups still work */
export const Listeners: Story = { args: { listeners: true } };

/** the surface has rendered before init resolves, so onRendered must still wait for the DOM update */
export const RenderedBeforeInit: Story = { args: { renderedBeforeInit: true } };

export const DelayedInit: Story = { args: { delayInit: true } };

export const NeverRenders: Story = { args: { neverRenders: true } };

export const NoDestructor: Story = { args: { noDestructor: true } };

export const InitChartThrows: Story = { args: { initChartThrows: true } };

export const InitChartThrowsUnhandled: Story = { args: { initChartThrows: true, noOnInitError: true } };

export const OnInitThrows: Story = { args: { onInitThrows: true } };

export const OnInitThrowsUnhandled: Story = { args: { onInitThrows: true, noOnInitError: true } };

export const Group: Story = { render: () => ({ render: () => h(LoggedGroup) }) };

export const GroupOnInitThrows: Story = { render: () => ({ render: () => h(LoggedGroup, { onInitThrows: true }) }) };
