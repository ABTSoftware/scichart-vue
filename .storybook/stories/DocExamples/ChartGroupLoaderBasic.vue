<script setup lang="ts">
import { NumericAxis, SciChartSurface } from "scichart";
import { ChartGroupLoader, SciChartDeclarative, SciChartVue } from "scichart-vue";

const initSlowChart = async (rootElement: string | HTMLDivElement) => {
    const { sciChartSurface, wasmContext } = await SciChartSurface.create(rootElement);
    sciChartSurface.xAxes.add(new NumericAxis(wasmContext));
    sciChartSurface.yAxes.add(new NumericAxis(wasmContext));

    // delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    return { sciChartSurface };
};

const chartStyle = { flex: "auto", minHeight: "200px" };
</script>

<template>
    <ChartGroupLoader style="min-width: 600px; display: flex">
        <SciChartVue id="slowLoadingChart" :init-chart="initSlowChart" :style="chartStyle" />
        <SciChartDeclarative :config="{}" :style="chartStyle" />
        <SciChartDeclarative :config="{}" :style="chartStyle" />
    </ChartGroupLoader>
</template>
