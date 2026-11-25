<script setup lang="ts">
import { computed } from "vue";
import { SciChartOverview } from "scichart";
import type { IOverviewOptions, SciChartSurface } from "scichart";
import type { IChartComponentPropsCore, IInitResult } from "../types";
import { useSciChartSurface } from "../SciChartSurfaceContext";
import SciChartVue from "./SciChartVue.vue";

defineOptions({ name: "SciChartNestedOverview" });

const props = defineProps<IChartComponentPropsCore<SciChartSurface> & { options?: IOverviewOptions }>();

defineSlots<{
    default?: () => unknown;
    fallback?: () => unknown;
}>();

const parentInitResult = useSciChartSurface<SciChartSurface>();
const parentSurface = computed(() => parentInitResult.value?.sciChartSurface ?? null);

const initChart = async (rootElement: string | HTMLDivElement): Promise<IInitResult<SciChartSurface>> => {
    const overview = await SciChartOverview.create(parentSurface.value!, rootElement, props.options);

    return {
        sciChartSurface: overview.overviewSciChartSurface,
        // a destructor runs on unmount even when init was cancelled, after the caller's onDelete
        destructor: () => overview.delete()
    };
};
</script>

<template>
    <SciChartVue
        v-if="parentSurface"
        :init-chart="initChart"
        :on-init="props.onInit"
        :on-rendered="props.onRendered"
        :on-delete="props.onDelete"
        :on-init-error="props.onInitError"
        :inner-container-props="props.innerContainerProps"
        :state-class-names="props.stateClassNames"
    >
        <template v-if="$slots.fallback" #fallback><slot name="fallback" /></template>
        <slot />
    </SciChartVue>
</template>
