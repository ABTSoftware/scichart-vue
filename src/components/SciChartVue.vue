<script
    setup
    lang="ts"
    generic="
        TSurface extends ISciChartSurfaceBase = ISciChartSurfaceBase,
        TInitResult extends IInitResult<TSurface> = IInitResult<TSurface>
    "
>
import "../configureDefaults";
import { computed, provide, useAttrs } from "vue";
import type { ISciChartSurfaceBase } from "scichart";
import type { IInitResult, TChartComponentPropsWithInit } from "../types";
import { SciChartSurfaceContext } from "../SciChartSurfaceContext";
import { defaultChartStateClassNames } from "../stateClassNames";
import { getStateClassNames } from "../utils";
import { useChartLifecycle } from "../composables/useChartLifecycle";
import { fallbackWrapperStyle } from "../fallbackStyles";
import { configOnChartMessage, missingInitChartMessage } from "../constants";
import DefaultFallback from "./DefaultFallback.vue";

defineOptions({ name: "SciChartVue" });

const props = defineProps<TChartComponentPropsWithInit<TSurface, TInitResult>>();

defineSlots<{
    /** rendered once the chart is initialized; reads the chart through {@link useSciChartSurface} */
    default?: () => unknown;
    /** shown over the chart until it is initialized; {@link DefaultFallback} when left out */
    fallback?: () => unknown;
}>();

const attrs = useAttrs();

if (!props.initChart) {
    throw new Error(missingInitChartMessage);
}

if (attrs.config !== undefined) {
    throw new Error(configOnChartMessage);
}

const { innerContainerRef, initResult, isInitialized, isRendered } = useChartLifecycle<TSurface, TInitResult>(props);

provide(SciChartSurfaceContext, initResult);

const stateClasses = computed(() =>
    getStateClassNames(
        { isInitialized: isInitialized.value, isRendered: isRendered.value },
        props.stateClassNames,
        defaultChartStateClassNames
    )
);

const innerContainerStyle = computed(() => [{ height: "100%", width: "100%" }, props.innerContainerProps?.style]);
</script>

<template>
    <!-- the caller's own class and style fall through and merge here; their position wins -->
    <div style="position: relative" :class="stateClasses">
        <div v-bind="innerContainerProps" ref="innerContainerRef" :style="innerContainerStyle" />
        <slot v-if="isInitialized" />
        <template v-else>
            <div v-if="$slots.fallback" :style="fallbackWrapperStyle"><slot name="fallback" /></div>
            <DefaultFallback v-else />
        </template>
    </div>
</template>
