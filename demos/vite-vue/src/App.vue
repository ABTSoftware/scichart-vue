<script setup lang="ts">
import { shallowRef } from "vue";
import {
    EAxisType,
    ESeriesType,
    MouseWheelZoomModifier,
    NumericAxis,
    SciChartSurface,
    SplineMountainRenderableSeries,
    XyDataSeries,
    ZoomExtentsModifier,
    ZoomPanModifier
} from "scichart";
import type { ISciChart2DDefinition } from "scichart";
import { ChartGroupLoader, SciChartDeclarative, SciChartNestedOverview, SciChartVue } from "scichart-vue";
import type { IInitResult, TResolvedReturnType } from "scichart-vue";

// the wasm files are copied to public/ by scripts/copy-wasm.mjs and served at "/", the default scichart-vue applies

const initChart = async (rootElement: string | HTMLDivElement) => {
    const { sciChartSurface, wasmContext } = await SciChartSurface.create(rootElement);

    sciChartSurface.xAxes.add(new NumericAxis(wasmContext));
    sciChartSurface.yAxes.add(new NumericAxis(wasmContext));

    const dataSeries = new XyDataSeries(wasmContext, { xValues: [1, 2, 3, 4], yValues: [1, 4, 7, 3] });
    sciChartSurface.renderableSeries.add(
        new SplineMountainRenderableSeries(wasmContext, {
            dataSeries,
            fill: "#3ca832",
            stroke: "#eb911c",
            strokeThickness: 4,
            opacity: 0.4
        })
    );
    sciChartSurface.chartModifiers.add(new ZoomPanModifier(), new MouseWheelZoomModifier(), new ZoomExtentsModifier());

    const appendPoint = () => dataSeries.append(dataSeries.count() + 1, Math.random() * 8);

    return { sciChartSurface, appendPoint };
};

type TInitResult = TResolvedReturnType<typeof initChart>;

// keep SciChart objects out of deep reactivity: a shallowRef holds the init result as it is
const mainChart = shallowRef<TInitResult | null>(null);

const onInit = (initResult: TInitResult) => {
    mainChart.value = initResult;
    const timer = setInterval(initResult.appendPoint, 1000);

    // runs on unmount, before the surface is deleted
    return () => {
        clearInterval(timer);
        mainChart.value = null;
    };
};

const config: ISciChart2DDefinition = {
    xAxes: [{ type: EAxisType.NumericAxis }],
    yAxes: [{ type: EAxisType.NumericAxis }],
    series: [{ type: ESeriesType.ColumnSeries, xyData: { xValues: [1, 2, 3, 4], yValues: [4, 2, 5, 3] } }]
};

const showCharts = shallowRef(true);
const groupInfo = shallowRef("loading...");
const onGroupRendered = (initResults: IInitResult[]) => (groupInfo.value = `${initResults.length} charts rendered`);
</script>

<template>
    <main>
        <h1>scichart-vue on Vite</h1>
        <label><input v-model="showCharts" type="checkbox" /> Show charts</label>
        <span> - group: {{ groupInfo }}</span>
        <button :disabled="!mainChart" @click="mainChart?.sciChartSurface.zoomExtents()">Zoom extents</button>
        <ChartGroupLoader v-if="showCharts" class="charts" @rendered="onGroupRendered">
            <SciChartVue
                :init-chart="initChart"
                class="chart"
                :inner-container-props="{ style: { height: '80%' } }"
                @init="onInit"
            >
                <SciChartNestedOverview style="height: 20%" />
            </SciChartVue>
            <SciChartDeclarative :config="config" class="chart" />
        </ChartGroupLoader>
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
