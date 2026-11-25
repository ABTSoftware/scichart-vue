import { inject } from "vue";
import type { InjectionKey, Ref } from "vue";
import type { IInitResult } from "./types";

/** The state of one chart within a {@link SciChartGroup} */
export type TGroupChartState = { isInitialized: boolean; isRendered: boolean; initResult: IInitResult | null };

/** What a {@link SciChartGroup} provides to the charts within it */
export interface ISciChartGroupContext {
    /** `true` once every chart within the group is initialized */
    readonly groupInitialized: Readonly<Ref<boolean>>;
    /** `true` once every chart within the group is initialized and has rendered at least once */
    readonly groupRendered: Readonly<Ref<boolean>>;
    /** the state of each chart within the group */
    readonly charts: ReadonlyMap<unknown, TGroupChartState>;
    addChartToGroup: (chart: unknown, isInitialized: boolean, initResult: IInitResult | null) => void;
    setChartRendered: (chart: unknown) => void;
    removeChartFromGroup: (chart: unknown) => void;
    /** passes an init error to the group's `onInitError`; returns whether the group has one */
    notifyError: (error: any) => boolean;
}

/** The injection key provided within a {@link SciChartGroup} */
export const SciChartGroupContext: InjectionKey<ISciChartGroupContext> = Symbol("SciChartGroupContext");

/** Returns the nearest enclosing {@link SciChartGroup}'s context, or `undefined` outside a group */
export function useSciChartGroup(): ISciChartGroupContext | undefined {
    return inject(SciChartGroupContext, undefined);
}
