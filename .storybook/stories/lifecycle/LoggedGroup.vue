<script setup lang="ts">
import { ChartGroupLoader, SciChartVue } from "scichart-vue";
import type { IInitResult } from "scichart-vue";
import { chartStyle, createLineSurface, log } from "./lifecycleLog";

/** A chart group that logs its callbacks; with `onInitThrows`, its chart's onInit throws */
const props = defineProps<{ onInitThrows?: boolean }>();

const initChart = async (rootElement: string | HTMLDivElement): Promise<IInitResult> => {
    const sciChartSurface = await createLineSurface(rootElement);
    sciChartSurface.addDeletable({ delete: () => log("surface deleted") });

    return { sciChartSurface, destructor: () => log("destructor") };
};

const onInit = () => {
    log("onInit");

    if (props.onInitThrows) {
        throw new Error("onInit failed");
    }
};
</script>

<template>
    <ChartGroupLoader
        :on-init="() => log('group onInit')"
        :on-rendered="() => log('group onRendered')"
        :on-init-error="() => log('group onInitError')"
    >
        <template #fallback><div data-testid="fallback">Loading...</div></template>
        <!-- at any depth: the chart joins the nearest group -->
        <section>
            <SciChartVue :init-chart="initChart" :on-init="onInit" :style="chartStyle">
                <div data-testid="child">child</div>
            </SciChartVue>
        </section>
    </ChartGroupLoader>
</template>
