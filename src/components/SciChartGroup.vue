<script setup lang="ts">
import { computed, provide, ref, shallowReactive, watch } from "vue";
import { SciChartGroupContext } from "../SciChartGroupContext";
import type { ISciChartGroupContext, TGroupChartState } from "../SciChartGroupContext";
import type { IInitResult, TSciChartGroupProps } from "../types";

defineOptions({ name: "SciChartGroup" });

const props = defineProps<TSciChartGroupProps>();

defineSlots<{ default?: () => unknown }>();

/**
 * Collects the init result of every chart within a group
 * @param charts the state of each chart within the group
 * @returns the init results, or `undefined` while any chart has none
 */
function getGroupInitResults(charts: ReadonlyMap<unknown, TGroupChartState>): IInitResult[] | undefined {
    const initResults = Array.from(charts.values()).map(({ initResult }) => initResult);

    if (!initResults.every((initResult): initResult is IInitResult => initResult !== null)) {
        return undefined;
    }

    return initResults;
}

// shallow: the map is tracked, the init results inside it are never made reactive
const charts = shallowReactive(new Map<unknown, TGroupChartState>());

const groupInitialized = computed(() => {
    const chartStates = Array.from(charts.values());
    return chartStates.length > 0 && chartStates.every(({ isInitialized }) => isInitialized);
});

const groupRendered = computed(
    () => groupInitialized.value && Array.from(charts.values()).every(({ isRendered }) => isRendered)
);

const context: ISciChartGroupContext = {
    groupInitialized,
    groupRendered,
    charts,
    addChartToGroup: (chart, isInitialized, initResult) => {
        charts.set(chart, { isInitialized, isRendered: false, initResult });
    },
    setChartRendered: chart => {
        const chartState = charts.get(chart);

        if (!chartState) {
            return;
        }

        charts.set(chart, { ...chartState, isRendered: true });
    },
    removeChartFromGroup: chart => {
        charts.delete(chart);
    },
    notifyError: error => {
        if (!props.onInitError) {
            return false;
        }

        props.onInitError(error);

        return true;
    }
};

provide(SciChartGroupContext, context);

// The watchers below run after the DOM update, like React effects, and read the live chart map: a chart that
// joined in the same update as the group initialized has no init result yet, so the callbacks wait until that
// chart is initialized too.

// set by the watcher that calls onInit, so onRendered waits for the update of whatever onInit changed
const isInitHandled = ref(false);

watch(
    groupInitialized,
    isGroupInitialized => {
        const initResults = getGroupInitResults(charts);
        const isHandled = isGroupInitialized && initResults !== undefined;

        if (props.onInit && isHandled) {
            props.onInit(initResults);
        }

        isInitHandled.value = isHandled;
    },
    { flush: "post" }
);

watch(
    [groupRendered, isInitHandled],
    ([isGroupRendered, isHandled]) => {
        const initResults = getGroupInitResults(charts);

        if (props.onRendered && isGroupRendered && isHandled && initResults) {
            props.onRendered(initResults);
        }
    },
    { flush: "post" }
);

// onDelete runs when the group stops being initialized, or when the group unmounts - before its charts unmount
watch(
    groupInitialized,
    (isGroupInitialized, _, onCleanup) => {
        const initResults = getGroupInitResults(charts);

        if (props.onDelete && isGroupInitialized && initResults) {
            onCleanup(() => {
                props.onDelete?.(initResults);
            });
        }
    },
    { flush: "post" }
);
</script>

<template>
    <slot />
</template>
