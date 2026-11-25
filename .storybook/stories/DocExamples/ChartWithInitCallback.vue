<script setup lang="ts">
import { SciChartVue } from "scichart-vue";
import type { TResolvedReturnType } from "scichart-vue";
import { chartStyle, drawMountainChart } from "./mountainChart";

type TInitResult = TResolvedReturnType<typeof drawMountainChart>;

// onInit runs once the chart is initialized, before the fallback is removed; the function it returns
// runs on unmount, before onDelete and before the surface is deleted
const onInit = (initResult: TInitResult) => {
    const timer = setInterval(initResult.toggleChartTheme, 1000);
    return () => clearInterval(timer);
};
</script>

<template>
    <SciChartVue :init-chart="drawMountainChart" :style="chartStyle" @init="onInit" />
</template>
