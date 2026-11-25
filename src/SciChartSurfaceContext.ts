import { inject, shallowRef } from "vue";
import type { InjectionKey, ShallowRef } from "vue";
import type { ISciChartSurfaceBase } from "scichart";
import type { IInitResult } from "./types";

/**
 * The injection key {@link SciChartVue} provides to its descendants.
 * Holds the chart's init result, `null` until the chart is initialized.
 * The ref is shallow: the init result and its surface are never made reactive.
 */
export const SciChartSurfaceContext: InjectionKey<Readonly<ShallowRef<IInitResult<ISciChartSurfaceBase> | null>>> =
    Symbol("SciChartSurfaceContext");

/**
 * Returns the init result of the nearest enclosing {@link SciChartVue}, `null` until it is initialized.
 * Outside a chart the ref stays `null`.
 *
 * Descendants in the default slot render only after init, so there it is already set.
 * Keep the value in a `shallowRef` or a plain variable - never in `ref()` or `reactive()`.
 */
export function useSciChartSurface<
    TSurface extends ISciChartSurfaceBase = ISciChartSurfaceBase,
    TInitResult extends IInitResult<TSurface> = IInitResult<TSurface>
>(): Readonly<ShallowRef<TInitResult | null>> {
    const initResult: Readonly<ShallowRef<IInitResult | null>> =
        inject(SciChartSurfaceContext, null) ?? shallowRef(null);

    return initResult as unknown as Readonly<ShallowRef<TInitResult | null>>;
}
