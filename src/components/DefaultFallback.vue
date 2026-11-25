<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef } from "vue";
import type { CSSProperties } from "vue";
import { DefaultSciChartLoader, SciChartSurfaceBase } from "scichart";

defineOptions({ name: "DefaultFallback" });

const rootRef = shallowRef<HTMLDivElement | null>(null);

const style: CSSProperties = {
    position: "absolute",
    height: "100%",
    width: "100%",
    top: 0,
    left: 0,
    textAlign: "center",
    background: SciChartSurfaceBase.DEFAULT_THEME.sciChartBackground
};

let removeLoader: (() => void) | undefined;

// only in the browser: setup also runs on the server, mounted hooks do not
onMounted(() => {
    const rootElement = rootRef.value!;
    const loader = new DefaultSciChartLoader();
    const loaderDiv = loader.addChartLoader(rootElement, SciChartSurfaceBase.DEFAULT_THEME);

    removeLoader = () => loader.removeChartLoader(rootElement, loaderDiv);
});

onUnmounted(() => {
    removeLoader?.();
    removeLoader = undefined;
});
</script>

<template>
    <div ref="rootRef" :style="style" />
</template>
