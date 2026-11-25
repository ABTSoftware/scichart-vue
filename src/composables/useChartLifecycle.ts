import { inject, markRaw, nextTick, onMounted, onUnmounted, ref, shallowRef } from "vue";
import type { Ref, ShallowRef } from "vue";
import { generateGuid } from "scichart";
import type { ISciChartSurfaceBase, SciChartSurfaceBase } from "scichart";
import { SciChartGroupContext } from "../SciChartGroupContext";
import type { IInitResult, TCleanupCallback, TChartComponentPropsWithInit } from "../types";
import { createChartRoot, waitForFirstRender } from "../utils";
import { wrongInitResultMessage } from "../constants";

/**
 * The props the lifecycle reads. They are read when each step runs, so the latest callbacks are used;
 * `initChart` is read once, on mount.
 */
export type TChartLifecycleOptions<
    TSurface extends ISciChartSurfaceBase,
    TInitResult extends IInitResult<TSurface>
> = Pick<
    TChartComponentPropsWithInit<TSurface, TInitResult>,
    "initChart" | "onInit" | "onRendered" | "onDelete" | "onInitError"
>;

export type TChartLifecycle<TInitResult> = {
    /** the element the chart is created in; bind it with `ref="innerContainerRef"` */
    innerContainerRef: Ref<HTMLDivElement | null>;
    /** the init result, or `null` until the chart is initialized. Shallow: the result is never made reactive */
    initResult: Readonly<ShallowRef<TInitResult | null>>;
    /** `true` once the init function has resolved, until the chart is deleted */
    isInitialized: Readonly<Ref<boolean>>;
    /** `true` once the chart is initialized and has rendered at least once, until the chart is deleted */
    isRendered: Readonly<Ref<boolean>>;
};

function validateResult<TSurface extends ISciChartSurfaceBase, TInitResult extends IInitResult<TSurface>>(
    result: TInitResult
): TInitResult {
    if (!result || !result.sciChartSurface) {
        throw new Error(wrongInitResultMessage);
    }

    markLifecycleManagedExternally(result.sciChartSurface);

    // Vue must never wrap SciChart objects in deep proxies (ADR 0006): if an app puts the init result or the
    // surface in ref() or reactive() anyway, markRaw keeps them as they are
    markRaw(result.sciChartSurface);
    return markRaw(result);
}

/**
 * This component removes the chart root before the async delete and may delete a surface twice
 * (e.g. the nested overview), so the matching memory-debug warnings are expected noise here.
 */
function markLifecycleManagedExternally(surface: ISciChartSurfaceBase) {
    // The flag lives on SciChartSurfaceBase; the ISciChartSurfaceBase interface does not expose it.
    (
        surface as ISciChartSurfaceBase & Pick<SciChartSurfaceBase, "isLifecycleManagedExternally">
    ).isLifecycleManagedExternally = true;
}

/**
 * Creates a chart in the returned container on mount and deletes it on unmount, registering it with the
 * enclosing group, if any. A port of scichart-react's `useChartLifecycle`: the same steps in the same order.
 *
 * Must be called from a component's `setup`.
 */
export function useChartLifecycle<TSurface extends ISciChartSurfaceBase, TInitResult extends IInitResult<TSurface>>(
    options: TChartLifecycleOptions<TSurface, TInitResult>
): TChartLifecycle<TInitResult> {
    const innerContainerRef = shallowRef<HTMLDivElement | null>(null);
    const initResult: ShallowRef<TInitResult | null> = shallowRef(null);
    const isInitialized = ref(false);
    const isRendered = ref(false);

    const groupContext = inject(SciChartGroupContext, undefined);

    let isMounted = false;
    let unmountChart: (() => void) | undefined;

    onMounted(() => {
        isMounted = true;

        const chartId = generateGuid();
        groupContext?.addChartToGroup(chartId, false, null);

        const rootElement = innerContainerRef.value!;

        const chartRoot = createChartRoot();
        rootElement.appendChild(chartRoot);

        const initChart = options.initChart;
        const initializationFunction = (root: HTMLDivElement) => initChart(root).then(validateResult);

        let cancelled = false;
        // the init result once onInit may run; deleted as a failed init if onInit throws
        let pendingInitResult: TInitResult | null = null;
        let cleanupCallback: TCleanupCallback | void;
        let renderedCleanup: TCleanupCallback | void;
        let stopWaitingForRender: (() => void) | undefined;

        // runs onRendered once the fallback is removed and the default slot is mounted: nextTick resolves
        // after the flush that patches the DOM and runs the children's mounted hooks
        const runOnRendered = (result: TInitResult) => {
            void nextTick(() => {
                if (!isMounted || initResult.value !== result) {
                    return;
                }

                renderedCleanup = options.onRendered?.(result);
            });
        };

        const runInit = async (): Promise<TInitResult | undefined> => {
            try {
                const result = await initializationFunction(chartRoot);

                // check if the component was unmounted before init finished
                if (isMounted) {
                    pendingInitResult = result;

                    // called before the state updates below, so it runs before the fallback is removed
                    if (options.onInit) {
                        cleanupCallback = options.onInit(result);
                    }

                    groupContext?.addChartToGroup(chartId, true, result);
                    initResult.value = result;
                    isInitialized.value = true;

                    stopWaitingForRender = waitForFirstRender(result.sciChartSurface, () => {
                        isRendered.value = true;
                        groupContext?.setChartRendered(chartId);
                        runOnRendered(result);
                    });
                } else {
                    cancelled = true;
                }

                return result;
            } catch (error: any) {
                const failedInitResult = pendingInitResult;

                // onInit threw: the surface exists, so it is deleted as a failed init
                if (failedInitResult) {
                    pendingInitResult = null;
                    initResult.value = null;
                    isInitialized.value = false;

                    if (typeof failedInitResult.destructor === "function") {
                        failedInitResult.destructor();
                    }

                    failedInitResult.sciChartSurface.delete();
                }

                if (options.onInitError) {
                    options.onInitError(error);
                }

                const isHandledByGroup = groupContext?.notifyError(error) ?? false;

                // leave an unhandled error visible unless an onInitError handled it
                if (!options.onInitError && !isHandledByGroup) {
                    throw error;
                }

                return undefined;
            }
        };

        const initPromise = runInit();

        const performCleanup = (result: TInitResult) => {
            stopWaitingForRender?.();

            if (!cancelled && renderedCleanup) {
                renderedCleanup();
                renderedCleanup = undefined;
            }

            if (!cancelled && cleanupCallback) {
                cleanupCallback();
                cleanupCallback = undefined;
            }

            if (!cancelled) {
                options.onDelete?.(result);
            }

            // runs whether or not the component was unmounted before init finished
            if (typeof result.destructor === "function") {
                result.destructor();
            }

            // the component is gone; drop its references to the deleted chart
            initResult.value = null;
            isInitialized.value = false;
            isRendered.value = false;

            groupContext?.removeChartFromGroup(chartId);
            result.sciChartSurface.delete();
        };

        unmountChart = () => {
            rootElement.removeChild(chartRoot);
            // wait for init to finish before deleting it; a failed init has nothing left to delete
            initPromise.then(
                result => result && performCleanup(result),
                () => undefined
            );
        };
    });

    // after the component's DOM is removed, like the cleanup of a React effect
    onUnmounted(() => {
        isMounted = false;
        unmountChart?.();
        unmountChart = undefined;
    });

    return { innerContainerRef, initResult, isInitialized, isRendered };
}
