<script setup lang="ts">
import { isProxy, ref } from "vue";
import { SciChartVue, useSciChartSurface } from "scichart-vue";
import type { IInitResult } from "scichart-vue";
import { chartStyle, createEmptyPieSurface, createLineSurface, log } from "./lifecycleLog";
import LoggedChild from "./LoggedChild.vue";

/** A chart that logs every lifecycle step, with an "Unmount" button */
const props = defineProps<{
    /** the surface is an empty pie, which never renders */
    neverRenders?: boolean;
    /** init waits for the "Finish init" button */
    delayInit?: boolean;
    noDestructor?: boolean;
    initChartThrows?: boolean;
    onInitThrows?: boolean;
    /** leaves out onInitError, so init errors are unhandled */
    noOnInitError?: boolean;
    /** init resolves only once the surface has rendered, so the chart is rendered as soon as it is initialized */
    renderedBeforeInit?: boolean;
    /** binds the callbacks as listeners (`@init`) instead of props (`:on-init`) */
    listeners?: boolean;
}>();

const mounted = ref(true);
let finishInit: (() => void) | undefined;

const initChart = async (rootElement: string | HTMLDivElement): Promise<IInitResult> => {
    log("initChart");

    if (props.initChartThrows) {
        throw new Error("initChart failed");
    }

    const sciChartSurface = await (props.neverRenders ? createEmptyPieSurface : createLineSurface)(rootElement);
    sciChartSurface.addDeletable({ delete: () => log("surface deleted") });

    if (props.renderedBeforeInit) {
        await new Promise<void>(resolve => {
            const handleRendered = () => {
                sciChartSurface.rendered.unsubscribe(handleRendered);
                resolve();
            };
            sciChartSurface.rendered.subscribe(handleRendered);
        });
    }

    if (props.delayInit) {
        await new Promise<void>(resolve => (finishInit = resolve));
    }

    log("initChart resolved");

    return props.noDestructor ? { sciChartSurface } : { sciChartSurface, destructor: () => log("destructor") };
};

const onInit = (initResult: IInitResult) => {
    log("onInit");

    // the wrapper must never hand out deep proxies of SciChart objects (ADR 0006)
    if (isProxy(initResult) || isProxy(initResult.sciChartSurface)) {
        log("onInit received a proxy");
    }

    // the wrapper owns the surface's lifecycle and tells SciChart so
    if (!(initResult.sciChartSurface as { isLifecycleManagedExternally?: boolean }).isLifecycleManagedExternally) {
        log("surface lifecycle not managed externally");
    }

    if (props.onInitThrows) {
        throw new Error("onInit failed");
    }

    return () => log("onInit cleanup");
};

const onInitError = props.noOnInitError ? undefined : () => log("onInitError");

const onRendered = () => {
    log("onRendered");
    return () => log("onRendered cleanup");
};

const onDelete = () => log("onDelete");

// read outside the chart, to check the context is scoped to the chart's descendants
const outsideSurface = useSciChartSurface();
</script>

<template>
    <div>
        <button @click="mounted = false">Unmount</button>
        <button v-if="delayInit" @click="finishInit?.()">Finish init</button>
        <span data-testid="outside-surface">{{ outsideSurface === null ? "none" : String(outsideSurface) }}</span>
        <template v-if="mounted">
            <SciChartVue
                v-if="listeners"
                :init-chart="initChart"
                :style="chartStyle"
                @init="onInit"
                @init-error="onInitError"
                @rendered="onRendered"
                @delete="onDelete"
            >
                <template #fallback><div data-testid="fallback">Loading...</div></template>
                <LoggedChild />
            </SciChartVue>
            <SciChartVue
                v-else
                :init-chart="initChart"
                :style="chartStyle"
                :on-init="onInit"
                :on-init-error="onInitError"
                :on-rendered="onRendered"
                :on-delete="onDelete"
            >
                <template #fallback><div data-testid="fallback">Loading...</div></template>
                <LoggedChild />
            </SciChartVue>
        </template>
    </div>
</template>
