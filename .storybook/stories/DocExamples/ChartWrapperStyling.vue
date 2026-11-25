<script setup lang="ts">
import { SciChartVue } from "scichart-vue";
import { chartStyle, drawMountainChart } from "./mountainChart";
</script>

<template>
    <SciChartVue
        :init-chart="drawMountainChart"
        :style="{ ...chartStyle, boxSizing: 'border-box', backgroundColor: 'darkslategrey', padding: '10px' }"
        :inner-container-props="{
            style: { backgroundColor: 'darkgrey', boxSizing: 'border-box', height: '80%', padding: '10px' }
        }"
    >
        <!-- the default slot is rendered only after the surface is initialized -->
        <div style="background: lightgrey; height: 20%; width: 100%; text-align: center">Nested Component Content</div>
    </SciChartVue>
</template>
