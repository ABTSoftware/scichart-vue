<script setup lang="ts">
import { onMounted, shallowRef, watch } from "vue";
import { LegendModifier } from "scichart";
import type { ILegendModifierOptions, SciChartSurface } from "scichart";
import { useSciChartSurface } from "../SciChartSurfaceContext";

defineOptions({ name: "SciChartNestedLegend" });

/**
 * @experimental This is a draft version of the component. Recommended to use only as a reference.
 */
const props = defineProps<{
    /** options of the {@link LegendModifier}; it is placed in this component's div */
    options?: Omit<ILegendModifierOptions, "placementDivId">;
}>();

const legendPlacementDivRef = shallowRef<HTMLDivElement | null>(null);
const parentInitResult = useSciChartSurface<SciChartSurface>();

// Started on mount, once the placement div exists: an immediate watcher runs its first callback in setup, whatever
// its flush. Created in a lifecycle hook, the watcher still belongs to this component and stops on unmount, which
// runs the cleanup. It re-runs only if the parent's surface changes.
onMounted(() => {
    watch(
        () => parentInitResult.value?.sciChartSurface,
        (parentSurface, _, onCleanup) => {
            if (!parentSurface || !legendPlacementDivRef.value) {
                return;
            }

            const legendModifier = new LegendModifier({
                ...props.options,
                placementDivId: legendPlacementDivRef.value
            });

            parentSurface.chartModifiers.add(legendModifier);

            onCleanup(() => {
                parentSurface.chartModifiers.remove(legendModifier, true);
            });
        },
        { immediate: true }
    );
});
</script>

<template>
    <div ref="legendPlacementDivRef" />
</template>
