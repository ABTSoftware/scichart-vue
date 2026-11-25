<script setup lang="ts">
import { SciChartVue } from "scichart-vue";
import { chartStyle, drawMountainChart } from "./mountainChart";

const initChart = async (rootElement: string | HTMLDivElement) => {
    const initResult = await drawMountainChart(rootElement);

    // never resolve, to keep the fallback on screen in this example
    await new Promise(() => {});

    return initResult;
};
</script>

<template>
    <SciChartVue :init-chart="initChart" :style="chartStyle">
        <template #fallback>
            <div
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
    </SciChartVue>
</template>
