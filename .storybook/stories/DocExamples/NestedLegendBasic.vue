<script setup lang="ts">
import { SciChartNestedLegend, SciChartVue } from "scichart-vue";
import { chartStyle, drawMountainChart } from "./mountainChart";
</script>

<template>
    <div style="display: flex; gap: 8px">
        <SciChartVue :init-chart="drawMountainChart" :style="chartStyle">
            <!-- the legend is placed in its own div, outside the chart's canvas -->
            <SciChartNestedLegend style="position: absolute; top: 8px; left: 8px" :options="{ showCheckboxes: true }" />
        </SciChartVue>
    </div>
</template>
