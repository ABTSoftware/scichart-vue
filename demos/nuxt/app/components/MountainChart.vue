<script setup lang="ts">
import { NumericAxis, SciChartSurface, SplineMountainRenderableSeries, XyDataSeries } from "scichart";
import { SciChartNestedOverview, SciChartVue } from "scichart-vue";

// runs only in the browser: SciChartVue calls it on mount, which never happens on the server
const initChart = async (rootElement: string | HTMLDivElement) => {
    const { sciChartSurface, wasmContext } = await SciChartSurface.create(rootElement);

    sciChartSurface.xAxes.add(new NumericAxis(wasmContext));
    sciChartSurface.yAxes.add(new NumericAxis(wasmContext));
    sciChartSurface.renderableSeries.add(
        new SplineMountainRenderableSeries(wasmContext, {
            dataSeries: new XyDataSeries(wasmContext, { xValues: [1, 2, 3, 4], yValues: [1, 4, 7, 3] }),
            fill: "#3ca832",
            stroke: "#eb911c",
            strokeThickness: 4
        })
    );

    return { sciChartSurface };
};
</script>

<template>
    <SciChartVue :init-chart="initChart" class="chart" :inner-container-props="{ style: { height: '80%' } }">
        <template #fallback><div class="fallback">Loading chart...</div></template>
        <SciChartNestedOverview style="height: 20%" />
    </SciChartVue>
</template>
