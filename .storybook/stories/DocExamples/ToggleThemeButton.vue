<script setup lang="ts">
import { useSciChartSurface } from "scichart-vue";
import type { TResolvedReturnType } from "scichart-vue";
import type { SciChartSurface } from "scichart";
import type { drawMountainChart } from "./mountainChart";

// the resolved result of the parent's initChart; set already, since the default slot renders after init
const initResult = useSciChartSurface<SciChartSurface, TResolvedReturnType<typeof drawMountainChart>>();
</script>

<template>
    <input type="button" value="Toggle Chart Theme" @click="initResult?.toggleChartTheme()" />
</template>
