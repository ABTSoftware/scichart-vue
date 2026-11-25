<script setup lang="ts" generic="TConfig extends string | TSurfaceDefinition">
import { computed, useAttrs } from "vue";
import { buildChart, registerAllTypes } from "scichart";
import type {
    ISciChartSurfaceBase,
    SciChartPieSurface,
    TSurfaceDefinition,
    TWebAssemblyChart,
    TWebAssemblyChart3D
} from "scichart";
import type {
    IInitResult,
    TChartComponentPropsWithConfig,
    TChartComponentPropsWithInit,
    TInitFunction,
    TSurfaceFromConfig
} from "../types";
import { initChartOnDeclarativeMessage, missingConfigMessage } from "../constants";
import SciChartVue from "./SciChartVue.vue";

defineOptions({ name: "SciChartDeclarative" });

const props = defineProps<TChartComponentPropsWithConfig<TSurfaceFromConfig<TConfig>, TConfig>>();

defineSlots<{
    /** rendered once the chart is initialized; reads the chart through {@link useSciChartSurface} */
    default?: () => unknown;
    /** shown over the chart until it is initialized; {@link DefaultFallback} when left out */
    fallback?: () => unknown;
}>();

/**
 * {@link buildChart} for any definition. Its overloads each accept one surface kind, so none
 * takes the `string | TSurfaceDefinition` union; this signature is the union of all of them.
 */
const buildAnyChart = buildChart as (
    divElementId: string | HTMLDivElement,
    definition: string | TSurfaceDefinition
) => Promise<TWebAssemblyChart | TWebAssemblyChart3D | SciChartPieSurface>;

/**
 * Creates a chart initialization function from a Builder API config.
 * This component is the only module in the package referencing the Builder API,
 * so apps that only use SciChartVue don't bundle it.
 */
function createChartFromConfig(config: string | TSurfaceDefinition): TInitFunction<ISciChartSurfaceBase> {
    return async (chartRoot: string | HTMLDivElement) => {
        // Since SciChart v6 the Builder API registers nothing on import: a chart type named only as
        // a string in a definition cannot pull its class into the bundle. Registering here rather
        // than at module scope is deliberate - this package declares every module except
        // configureDefaults side-effect-free, so a bundler may keep only the bindings it needs and
        // drop a module-scope call. registerAllTypes is idempotent.
        registerAllTypes();

        const chart = await buildAnyChart(chartRoot, config);

        if ("sciChartSurface" in chart) {
            // 2D and polar
            return { sciChartSurface: chart.sciChartSurface };
        }

        if ("sciChart3DSurface" in chart) {
            return { sciChartSurface: chart.sciChart3DSurface };
        }

        // Pie
        return { sciChartSurface: chart };
    };
}

const attrs = useAttrs();

if (!props.config) {
    throw new Error(missingConfigMessage);
}

if (attrs.initChart !== undefined || attrs["init-chart"] !== undefined) {
    throw new Error(initChartOnDeclarativeMessage);
}

// the config is read once, like initChart: a new config does not rebuild the chart
const initChart = createChartFromConfig(props.config);

// the callbacks are typed for the surface the config creates; SciChartVue sees the base surface
const chartProps = computed(
    () =>
        ({
            initChart,
            onInit: props.onInit,
            onRendered: props.onRendered,
            onDelete: props.onDelete,
            onInitError: props.onInitError,
            innerContainerProps: props.innerContainerProps,
            stateClassNames: props.stateClassNames
        }) as unknown as TChartComponentPropsWithInit<ISciChartSurfaceBase, IInitResult<ISciChartSurfaceBase>>
);
</script>

<template>
    <SciChartVue v-bind="chartProps">
        <template v-if="$slots.fallback" #fallback><slot name="fallback" /></template>
        <slot />
    </SciChartVue>
</template>
