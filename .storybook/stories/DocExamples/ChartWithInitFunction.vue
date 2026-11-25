<script setup lang="ts">
import { SciChartVue } from "scichart-vue";
import { chartStyle, drawMountainChart } from "./mountainChart";
</script>

<template>
    <!-- the init function creates the surface in the root element it is given and resolves to { sciChartSurface } -->
    <SciChartVue :init-chart="drawMountainChart" :style="chartStyle" />
</template>
