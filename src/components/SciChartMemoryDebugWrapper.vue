<script setup lang="ts">
import { onBeforeMount, ref } from "vue";
import { MemoryUsageHelper, SciChartSurface } from "scichart";

defineOptions({ name: "SciChartMemoryDebugWrapper" });

const props = defineProps<{
    /** Whether the default slot is rendered on the first render. Defaults to false */
    defaultRenderChildren?: boolean;
}>();

defineSlots<{ default?: () => unknown }>();

// before any chart in the slot mounts, and never on the server
onBeforeMount(() => {
    MemoryUsageHelper.isMemoryUsageDebugEnabled = true;
    SciChartSurface.autoDisposeWasmContext = true;
    SciChartSurface.wasmContextDisposeTimeout = 0;
});

const drawChart = ref(props.defaultRenderChildren ?? false);

const handleClick = () => {
    // force garbage collection in Chrome if enabled with --js-flags="--expose-gc"
    (window as Window & { gc?: () => void }).gc?.();
    const state = MemoryUsageHelper.objectRegistry.getState();
    console.log("state", state);
};
</script>

<template>
    <!-- Sticky rather than fixed, and the children sit outside it: the slot stays in normal flow
         while the controls stay in view -->
    <div style="position: sticky; top: 0; z-index: 20; background: #fff">
        <input v-model="drawChart" type="checkbox" /> Render Child Components Tree
        <br />
        <input type="button" value="Log Object Registry State" @click="handleClick" />
    </div>
    <slot v-if="drawChart" />
</template>
