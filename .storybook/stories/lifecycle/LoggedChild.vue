<script setup lang="ts">
import { isProxy } from "vue";
import { useSciChartSurface } from "scichart-vue";
import { log } from "./lifecycleLog";

// rendered in the chart's default slot, so only after init: the surface context is already set
const initResult = useSciChartSurface();

if (!initResult.value) {
    log("child saw no init result");
} else if (isProxy(initResult.value) || isProxy(initResult.value.sciChartSurface)) {
    log("child received a proxy");
}
</script>

<template>
    <div data-testid="child">child</div>
</template>
