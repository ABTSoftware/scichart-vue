<script setup lang="ts">
import { ref } from "vue";
import { NumericAxis, SciChartSurface } from "scichart";
import { ChartGroupLoader, SciChartDeclarative, SciChartVue } from "scichart-vue";
import type { IInitResult } from "scichart-vue";

const hasError = ref(false);

const initFailingChart = async (rootElement: string | HTMLDivElement): Promise<IInitResult> => {
    const { sciChartSurface, wasmContext } = await SciChartSurface.create(rootElement);
    sciChartSurface.xAxes.add(new NumericAxis(wasmContext));
    sciChartSurface.yAxes.add(new NumericAxis(wasmContext));

    // delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // this story exists to show the group's error path, so the throw is the point
    throw new Error("Something wrong!");
};

const chartStyle = { flex: "auto", minHeight: "200px" };
</script>

<template>
    <ChartGroupLoader
        style="min-width: 600px; display: flex; position: relative"
        @init="(initResults: IInitResult[]) => console.log('initialized', initResults.length, 'charts')"
        @init-error="hasError = true"
    >
        <template #fallback>
            <!-- displayed if an error happens during initialization -->
            <div v-if="hasError" style="background: red; height: 100%; display: flex; justify-content: center">
                <div style="flex: none; align-self: center; font-size: 1.5em; max-width: 100%; text-align: center">
                    This is a custom Error Message: An error occurred during initialization!
                </div>
            </div>
            <!-- displayed while the charts are being initialized -->
            <div
                v-else
                style="
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background-color: #242529;
                    font-size: 30px;
                    color: grey;
                "
            >
                Loading...
            </div>
        </template>
        <SciChartVue id="slowLoadingChart" :init-chart="initFailingChart" :style="chartStyle" />
        <SciChartDeclarative :config="{}" :style="chartStyle" />
        <SciChartDeclarative :config="{}" :style="chartStyle" />
    </ChartGroupLoader>
</template>
