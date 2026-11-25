<script setup lang="ts">
import { EAutoRange, EAxisType, EThemeProviderType, NumberRange, SciChartDefaults, build2DChart } from "scichart";
import { FastLineRenderableSeries, XyDataSeries, XyScatterRenderableSeries } from "scichart";
import { ChartGroupLoader, SciChartVue } from "scichart-vue";
import type { IInitResult, TResolvedReturnType } from "scichart-vue";
import Surface3DChart from "./Surface3DChart.vue";

SciChartDefaults.performanceWarnings = false;

// a function that simulates an async data fetching
const getData = async (offset = 0) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const xValues = Array.from(Array(20).keys()).map(x => x + offset);
    return { xValues, yValues: xValues.map(() => Math.abs(Math.random() * 10)) };
};

const initChart = async (rootElement: string | HTMLDivElement) => {
    // for demonstration purposes, the Builder API is used explicitly here
    const { sciChartSurface, wasmContext } = await build2DChart(rootElement, {
        xAxes: {
            type: EAxisType.NumericAxis,
            options: { autoRange: EAutoRange.Always, growBy: new NumberRange(0.2, 0.2) }
        },
        yAxes: { type: EAxisType.NumericAxis, options: { autoRange: EAutoRange.Always } },
        surface: { theme: { type: EThemeProviderType.Dark }, title: "Scatter Chart", titleStyle: { fontSize: 20 } }
    });

    const data = await getData();
    const dataSeries = new XyDataSeries(wasmContext, data);

    sciChartSurface.renderableSeries.add(
        new XyScatterRenderableSeries(wasmContext, { dataSeries }),
        new FastLineRenderableSeries(wasmContext, { dataSeries, stroke: "#50C7E0" })
    );

    let offset = 0;
    const updateData = () => {
        offset += 1;
        dataSeries.append(20 + offset, Math.abs(Math.random() * 10));
    };

    return { sciChartSurface, updateData };
};

type TInitResult = TResolvedReturnType<typeof initChart>;

// update chart 1 on a timer; the returned cleanup stops it on unmount
const onChart1Init = (initResult: TInitResult) => {
    const token = setInterval(initResult.updateData, 500);
    return () => clearInterval(token);
};

// log counts, not the init results: the console keeps every logged object alive while DevTools is open
const onGroupInit = (initResults: IInitResult[]) => console.log("Group onInit", initResults.length, "charts");

const chartStyle = { width: "600px", height: "300px" };
</script>

<template>
    <ChartGroupLoader :on-init="onGroupInit">
        <SciChartVue :init-chart="initChart" :style="chartStyle" @init="onChart1Init">
            <template #fallback
                ><div class="fallback">Data fetching &amp; Chart Initialization in progress</div></template
            >
        </SciChartVue>
        <hr />
        <SciChartVue :init-chart="initChart" :style="chartStyle" />
        <hr />
        <Surface3DChart />
    </ChartGroupLoader>
</template>
