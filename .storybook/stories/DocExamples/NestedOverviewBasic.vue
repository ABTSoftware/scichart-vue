<script setup lang="ts">
import { SciChartNestedOverview, SciChartVue } from "scichart-vue";
import { chartStyle, drawMountainChart } from "./mountainChart";
</script>

<template>
    <!-- the inner container leaves room for the overview below it -->
    <SciChartVue
        :init-chart="drawMountainChart"
        :style="chartStyle"
        :inner-container-props="{ style: { height: '80%' } }"
    >
        <SciChartNestedOverview style="height: 20%" />
    </SciChartVue>
</template>
