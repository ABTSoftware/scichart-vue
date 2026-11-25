<script setup lang="ts">
import { ref } from "vue";
import { EAxisType, ESeriesType } from "scichart";
import type { ISciChart2DDefinition } from "scichart";
import { ChartGroupLoader, SciChartDeclarative } from "scichart-vue";
import type { IInitResult } from "scichart-vue";

const config: ISciChart2DDefinition = {
    xAxes: [{ type: EAxisType.NumericAxis }],
    yAxes: [{ type: EAxisType.NumericAxis }],
    series: [{ type: ESeriesType.ColumnSeries, xyData: { xValues: [1, 2, 3, 4], yValues: [4, 2, 5, 3] } }]
};

const status = ref("rendered on the server; charts load in the browser");
const onGroupRendered = (initResults: IInitResult[]) => (status.value = `${initResults.length} charts rendered`);
</script>

<template>
    <main>
        <h1>scichart-vue on Nuxt (SSR)</h1>
        <p data-testid="status">{{ status }}</p>
        <ChartGroupLoader class="charts" @rendered="onGroupRendered">
            <MountainChart />
            <SciChartDeclarative :config="config" class="chart" />
        </ChartGroupLoader>
        <NuxtLink to="/about">Another route</NuxtLink>
    </main>
</template>

<style>
.charts {
    display: flex;
    gap: 8px;
}
.chart {
    flex: 1;
    height: 400px;
}
</style>
