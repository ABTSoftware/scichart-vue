<script setup lang="ts">
import { computed, ref } from "vue";
import type { IInitResult, TChartGroupLoaderProps } from "../types";
import { defaultGroupStateClassNames } from "../stateClassNames";
import { getStateClassNames } from "../utils";
import { groupFallbackWrapperStyle } from "../fallbackStyles";
import SciChartGroup from "./SciChartGroup.vue";
import DefaultFallback from "./DefaultFallback.vue";

defineOptions({ name: "ChartGroupLoader", inheritAttrs: false });

const props = defineProps<TChartGroupLoaderProps>();

defineSlots<{
    /** the content holding the charts of the group, at any depth */
    default?: () => unknown;
    /** shown over the whole group until every chart is initialized; {@link DefaultFallback} when left out */
    fallback?: () => unknown;
}>();

const isInitialized = ref(false);
const isRendered = ref(false);

const handleInit = (chartInitResults: IInitResult[]) => {
    props.onInit?.(chartInitResults);
    isInitialized.value = true;
};

const handleRendered = (chartInitResults: IInitResult[]) => {
    props.onRendered?.(chartInitResults);
    isRendered.value = true;
};

const stateClasses = computed(() =>
    getStateClassNames(
        { isInitialized: isInitialized.value, isRendered: isRendered.value },
        props.stateClassNames,
        defaultGroupStateClassNames
    )
);
</script>

<template>
    <SciChartGroup :on-init="handleInit" :on-rendered="handleRendered" :on-init-error="props.onInitError">
        <!-- the fallback below is absolutely positioned and must resolve against this element, so it needs a
             positioned ancestor here. The caller's own position wins, since $attrs is bound after it -->
        <div style="position: relative" :class="stateClasses" v-bind="$attrs">
            <slot />
            <!-- both branches are wrapped, so the default overlay is layered above the per-chart overlays
                 exactly as a custom one is -->
            <div v-if="!isInitialized" :style="groupFallbackWrapperStyle">
                <slot name="fallback"><DefaultFallback /></slot>
            </div>
        </div>
    </SciChartGroup>
</template>
