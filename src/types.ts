import type { HTMLAttributes } from "vue";
import type {
    ESciChartSurfaceType,
    ISciChartSurfaceBase,
    SciChart3DSurface,
    SciChartPieSurface,
    SciChartPolarSurface,
    SciChartSurface,
    TSurfaceDefinition
} from "scichart";

/** Describes the core return type of a chart initialization function */
export interface IInitResult<TSurface extends ISciChartSurfaceBase = ISciChartSurfaceBase> {
    /** the created surface; deleted on unmount */
    sciChartSurface: TSurface;
    /**
     * an optional callback to clean up disposable entities, other than the surface, created within `initChart`.
     * Executes on unmount, even if init has not finished, before the surface is deleted
     */
    destructor?: TCleanupCallback;
}

/**
 * Describes the type of a chart initialization function
 * @param rootElement the internal element that should be used to create a chart
 * @returns a Promise with the initialization result object containing the created surface reference as `sciChartSurface` property
 */
export type TInitFunction<
    TSurface extends ISciChartSurfaceBase = SciChartSurface,
    TInitResult extends IInitResult<TSurface> = IInitResult<TSurface>
> = (rootElement: string | HTMLDivElement) => Promise<TInitResult>;

/** The attributes of a div, as Vue types them */
export type TDivProps = HTMLAttributes;

/** A function that undoes what a callback set up */
export type TCleanupCallback = () => void;

/** Class names a component adds to its element as its charts reach each state */
export interface IStateClassNames {
    /** added once the charts are initialized */
    initialized: string;
    /**
     * added once the charts are initialized and have rendered at least once.
     * A chart has rendered once its surface has raised its `rendered` event, which does not mean it is on screen
     * yet; a pie chart raises it only once it has a segment
     */
    rendered: string;
}

/**
 * Describes the common props shared by {@link SciChartVue} and {@link SciChartDeclarative}.
 * The fallback is the `#fallback` slot, the children are the default slot, and any other attribute
 * falls through to the outer div.
 */
export interface IChartComponentPropsCore<
    TSurface extends ISciChartSurfaceBase,
    TInitResult extends IInitResult<TSurface> = IInitResult<TSurface>
> {
    /**
     * called after init, before the fallback is removed; skipped if unmounted earlier.
     * May return a cleanup function. `@init` binds to this prop too
     */
    onInit?: (initResult: TInitResult) => TCleanupCallback | void;
    /**
     * called after the first render, once the fallback is removed and the default slot is mounted;
     * see {@link IStateClassNames.rendered}. May return a cleanup function
     */
    onRendered?: (initResult: TInitResult) => TCleanupCallback | void;
    /**
     * called on unmount, before the surface is deleted; skipped if `onInit` was.
     * For what `initChart` created, use {@link IInitResult.destructor}
     */
    onDelete?: (initResult: TInitResult) => void;
    /** called when the initialization function or `onInit` throws; the error is then not rethrown */
    onInitError?: (err?: any) => void;
    /** attributes passed to the inner container of the chart */
    innerContainerProps?: TDivProps;
    /**
     * class names added to the element as the chart reaches each state;
     * a state left out uses its {@link defaultChartStateClassNames} entry, and an empty string adds no class
     */
    stateClassNames?: Partial<IStateClassNames>;
}

/** Describes the props of {@link SciChartVue} */
export interface TChartComponentPropsWithInit<
    TSurface extends ISciChartSurfaceBase,
    TInitResult extends IInitResult<TSurface>
> extends IChartComponentPropsCore<TSurface, TInitResult> {
    /**
     * An initialization function which should return surface instance created on the provided root element.
     */
    initChart: TInitFunction<TSurface, TInitResult>;
}

/** Describes the props of {@link SciChartDeclarative} */
export interface TChartComponentPropsWithConfig<
    TSurface extends ISciChartSurfaceBase,
    TConfig extends string | TSurfaceDefinition = string | TSurfaceDefinition
> extends IChartComponentPropsCore<TSurface, IInitResult<TSurface>> {
    /**
     * A string with chart definition or configuration object acceptable by SciChart Builder API
     */
    config: TConfig;
}

/**
 * The surface type a Builder API chart definition creates, chosen by its `type` field.
 * A definition without `type` creates a 2D {@link SciChartSurface}.
 * A JSON string is opaque at compile time, so it maps to {@link ISciChartSurfaceBase}.
 */
export type TSurfaceFromConfig<TConfig extends string | TSurfaceDefinition> = TConfig extends string
    ? ISciChartSurfaceBase
    : TConfig extends { type: ESciChartSurfaceType.Default3D }
      ? SciChart3DSurface
      : TConfig extends { type: ESciChartSurfaceType.Pie2D }
        ? SciChartPieSurface
        : TConfig extends { type: ESciChartSurfaceType.Polar2D }
          ? SciChartPolarSurface
          : SciChartSurface;

/** The value a function's returned promise resolves to, e.g. the init result of an init function */
export type TResolvedReturnType<TFunc extends (...args: any) => any> = Awaited<ReturnType<TFunc>>;

/** Describes the props of {@link SciChartGroup} */
export interface TSciChartGroupProps {
    /** called once every chart within the group is initialized */
    onInit?: (chartInitResults: IInitResult[]) => void;
    /**
     * called once every chart within the group is initialized and has rendered at least once,
     * whichever happens last; see {@link IStateClassNames.rendered}. Called after {@link TSciChartGroupProps.onInit}
     */
    onRendered?: (chartInitResults: IInitResult[]) => void;
    /** called when the group's charts are unmounted, before they are deleted */
    onDelete?: (chartInitResults: IInitResult[]) => void;
    /** called when a chart's initialization function or `onInit` throws; the error is then not rethrown */
    onInitError?: (error: any) => void;
}

/**
 * Describes the props of {@link ChartGroupLoader}. The fallback is the `#fallback` slot, and any other attribute
 * falls through to its div
 */
export interface TChartGroupLoaderProps {
    /** called once all charts are initialized, while the fallback is still shown */
    onInit?: (chartInitResults: IInitResult[]) => void;
    /**
     * called once all charts are initialized and have rendered at least once, after the fallback is removed;
     * see {@link IStateClassNames.rendered}
     */
    onRendered?: (chartInitResults: IInitResult[]) => void;
    /** a callback function used when an initialization function has thrown an error */
    onInitError?: (error: any) => void;
    /**
     * class names added to the element as the charts within the group reach each state;
     * a state left out uses its {@link defaultGroupStateClassNames} entry, and an empty string adds no class
     */
    stateClassNames?: Partial<IStateClassNames>;
}
