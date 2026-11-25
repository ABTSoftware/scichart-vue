<script setup lang="ts">
import { SciChartVue } from "scichart-vue";
import { chartStyle, drawMountainChart } from "./mountainChart";
import ToggleThemeButton from "./ToggleThemeButton.vue";
</script>

<template>
    <SciChartVue
        :init-chart="drawMountainChart"
        :style="chartStyle"
        :inner-container-props="{ style: { height: '80%' } }"
    >
        <!-- the default slot is rendered only after the surface is initialized -->
        <ToggleThemeButton />
    </SciChartVue>
</template>
