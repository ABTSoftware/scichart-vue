# SciChart.Vue - Official Vue 3 Component Wrapper for SciChart.js: High Performance [JavaScript Chart Library](https://www.scichart.com/javascript-chart-features/)

scichart-vue is the official Vue 3 component for SciChart.js. It follows the same lifecycle and semantics as
[scichart-react](https://www.npmjs.com/package/scichart-react), expressed the Vue way: slots, `provide`/`inject`
and attribute fallthrough.

SciChart.Vue requires the core [SciChart.js](https://www.npmjs.com/package/scichart) package and uses it as a peer
dependency. scichart-vue itself is MIT licensed; find the core library licensing info at
[https://www.scichart.com/licensing-scichart-js/](https://www.scichart.com/licensing-scichart-js/).

## What does SciChart.Vue do?

-   Wraps the lifecycle of SciChart.js in a Vue component, so charts are initialized and deleted - with all their
    memory - exactly when the component mounts and unmounts.
-   Creates a chart from an initialization function (`SciChartVue`) or from a Builder API config (`SciChartDeclarative`).
-   Links multiple charts into one group with one shared loader (`ChartGroupLoader`, `SciChartGroup`).
-   Works with Nuxt and other server-rendering setups: nothing touches SciChart on the server.

## Getting Started

### Prerequisites

-   `vue` 3.3+
-   `scichart` 6.0.13+

### Installing

```
npm install scichart scichart-vue@beta
```

The package is ESM only, with one module per component, and tree-shakable: an app that only uses `SciChartVue`
never bundles the Builder API.

### Loading required WASM dependencies

SciChart.js requires WebAssembly binaries to work. Since v6 the engine is modular - a core plus side modules it
loads at runtime - so the payload is the whole `_wasm` **directory**, not a single file: the core
(`scichart.wasm`, with `scichart-nosimd.wasm` and `scichart-64.wasm` picked per browser capability) is fetched for
every chart, and `scichart-charting3d.wasm` for the first 3D chart. Copy the directory to your site root, e.g. into
Vite's `public/` folder:

```js
// vite.config.js - or copy node_modules/scichart/_wasm/*.wasm to public/ in a build step
import { viteStaticCopy } from "vite-plugin-static-copy";

export default {
    plugins: [
        vue(),
        viteStaticCopy({
            targets: [
                {
                    src: "node_modules/scichart/_wasm/*.wasm",
                    dest: ""
                }
            ]
        })
    ]
};
```

Find detailed info at [Deploying Wasm Docs](https://www.scichart.com/documentation/js/current/2d-charts/surface/deploying-wasm/).

By default scichart-vue applies the equivalent of:

```typescript
SciChartSurface.configure({ wasmUrl: "/scichart.wasm" });
```

The core's own default is the page-relative `"scichart.wasm"`, which resolves to a different file on every route of
a single-page app. The default is applied at import time by the `configureSciChartDefaults` module - the only module
of the package with a side effect - which is bundled whenever your app uses the chart components. It is applied only
while your app has not configured wasm loading itself (`SciChartSurface.configure(...)`, `loadWasmFromCDN()`,
`loadWasmLocal()`), so your configuration wins whichever module is evaluated first.

### Using

There are two chart components:

-   **`SciChartVue`** - takes an initialization function via the `initChart` prop. This is the primary component for
    code-first apps and produces the smallest bundles.
-   **`SciChartDeclarative`** - takes a chart definition (object or JSON string) via the `config` prop and creates the
    chart with the [Builder API](https://www.scichart.com/documentation/js/current/2d-charts/builder-api/builder-api-overview/).
    The Builder API is only bundled by apps that use this component. It registers every built-in chart type, so any
    definition works with no setup.

#### With Initialization Function (SciChartVue)

Pass a function which creates a surface on the provided root element and resolves to `{ sciChartSurface }`.

```vue
<script setup lang="ts">
import { NumericAxis, SciChartSurface, SplineMountainRenderableSeries, XyDataSeries } from "scichart";
import { SciChartVue } from "scichart-vue";

// Call loadWasmFromCDN once before SciChart.js is initialised to load Wasm files from our CDN
SciChartSurface.loadWasmFromCDN();

const initChart = async (rootElement: string | HTMLDivElement) => {
    const { sciChartSurface, wasmContext } = await SciChartSurface.create(rootElement);

    sciChartSurface.xAxes.add(new NumericAxis(wasmContext));
    sciChartSurface.yAxes.add(new NumericAxis(wasmContext));
    sciChartSurface.renderableSeries.add(
        new SplineMountainRenderableSeries(wasmContext, {
            dataSeries: new XyDataSeries(wasmContext, { xValues: [1, 2, 3, 4], yValues: [1, 4, 7, 3] }),
            fill: "#3ca832",
            stroke: "#eb911c",
            strokeThickness: 4
        })
    );

    return { sciChartSurface };
};
</script>

<template>
    <SciChartVue :init-chart="initChart" style="width: 800px; height: 600px" />
</template>
```

The init result type follows `initChart`: return extra fields (`{ sciChartSurface, updateData }`) and the callbacks
receive them, typed.

#### With Config (SciChartDeclarative)

```vue
<script setup lang="ts">
import { EAxisType, ESeriesType } from "scichart";
import type { ISciChart2DDefinition } from "scichart";
import { SciChartDeclarative } from "scichart-vue";

const config: ISciChart2DDefinition = {
    xAxes: [{ type: EAxisType.NumericAxis }],
    yAxes: [{ type: EAxisType.NumericAxis }],
    series: [{ type: ESeriesType.SplineMountainSeries, xyData: { xValues: [1, 2, 3, 4], yValues: [1, 4, 7, 3] } }]
};
</script>

<template>
    <SciChartDeclarative :config="config" style="width: 800px; height: 600px" />
</template>
```

The surface type in callbacks such as `onInit` follows the `type` of the `config` object: an
`ESciChartSurfaceType.Default3D` definition gives a `SciChart3DSurface`, a definition without `type` a
`SciChartSurface`. A JSON string config gives the base surface type `ISciChartSurfaceBase`; Vue templates cannot
pass type arguments, so narrow it in the callback if you need to.

**NOTE** `initChart` and `config` are read once, when the component mounts. Changing them later does not recreate
the chart; to recreate it, change the component's `key`.

### Props, slots and attributes

| `SciChartVue` / `SciChartDeclarative` | Description                                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------- |
| `initChart` / `config`                | the initialization function / the Builder API definition (required)                |
| `onInit`, `onRendered`                | lifecycle callbacks, see below; may return a cleanup                               |
| `onDelete`, `onInitError`             | lifecycle callbacks, see below                                                     |
| `innerContainerProps`                 | attributes of the inner div that holds the chart, e.g. `{ style: { height: "80%" } }` |
| `stateClassNames`                     | override the state classes, see below                                              |
| `#fallback` slot                      | shown over the chart until it is initialized; SciChart's own loader by default    |
| default slot                          | rendered only once the chart is initialized, e.g. a nested overview or legend      |
| any other attribute                   | falls through to the outer div (`class`, `style`, `id`, listeners...)              |

The callbacks are props, so `:on-init="fn"` and `@init="fn"` are the same thing - and both keep the return value,
so a cleanup returned from an `@init` handler runs on unmount too.

## Lifecycle callbacks and cleanup

`SciChartVue` and `SciChartDeclarative` call these synchronous callbacks:

| Callback     | When it is called                                       | Fallback shown | Default slot mounted |
| ------------ | ------------------------------------------------------- | -------------- | -------------------- |
| `onInit`     | the init function has resolved                          | yes            | no                   |
| `onRendered` | the chart is initialized and has rendered at least once | no             | yes                  |
| `onDelete`   | the component is unmounted                              | -              | -                    |

`onInit` and `onRendered` may return a cleanup function, called when the component is unmounted.

`onInit` and `onDelete` are not called when the component is unmounted before the init function has resolved, so
use `onDelete` only for what `onInit` set up.

To release what the init function itself created besides the surface - subscriptions, objects holding the surface,
timers - return a `destructor` with the surface. It is called on unmount, even if the init function has not resolved
yet, before the surface is deleted:

```ts
const initChart = async (rootElement: string | HTMLDivElement) => {
    const { sciChartSurface } = await SciChartSurface.create(rootElement);
    const subscription = subscribeToData(sciChartSurface);

    return { sciChartSurface, destructor: () => subscription.unsubscribe() };
};
```

On unmount, the chart's root element is removed with the component, then - once the init function has settled - the
steps run in this order:

1. the cleanup returned by `onRendered`, if it was called
2. the cleanup returned by `onInit`, if it was called
3. `onDelete`, if `onInit` was called
4. `destructor`
5. the chart leaves its group, if any
6. the surface is deleted, along with everything added to it with `sciChartSurface.addDeletable()`

If the init function or `onInit` throws, whatever init created is deleted and the error goes to `onInitError` (and
to the enclosing group's `onInitError`). With neither, the error is rethrown as an unhandled promise rejection.

## Never put a surface in `ref()` or `reactive()`

Vue's `ref()` and `reactive()` wrap objects in deep proxies. SciChart objects are backed by WebAssembly memory; a
proxied surface breaks and leaks. scichart-vue keeps init results in `shallowRef` and marks every init result and
surface with `markRaw`, so even an accidental `ref(initResult)` leaves them unwrapped - but keep your own SciChart
objects (data series, axes, the wasm context) in `shallowRef`, `markRaw` or plain variables:

```ts
const dataSeries = shallowRef<XyDataSeries | null>(null); // not ref()
```

## Reading the chart from descendants

`useSciChartSurface()` returns the nearest `SciChartVue`'s init result as a readonly shallow ref (`null` until the
chart is initialized). The default slot renders only after init, so there it is always set:

```vue
<script setup lang="ts">
import { useSciChartSurface } from "scichart-vue";
import type { SciChartSurface } from "scichart";

const initResult = useSciChartSurface<SciChartSurface>();
const zoomExtents = () => initResult.value?.sciChartSurface.zoomExtents();
</script>
```

The underlying injection keys, `SciChartSurfaceContext` and `SciChartGroupContext`, are exported too.

## Groups

`ChartGroupLoader` shows one fallback over a group of charts until every chart in it is initialized; any
`SciChartVue` or `SciChartDeclarative` below it, at any depth, joins the group. Its `onInit` is called while the
fallback is still shown, and its `onRendered` once the fallback has been removed. `SciChartGroup` is the same
without any markup or fallback, with an extra `onDelete`.

```vue
<ChartGroupLoader @init="initResults => syncCharts(initResults)">
    <template #fallback><MySpinner /></template>
    <SciChartVue :init-chart="initPriceChart" />
    <SciChartVue :init-chart="initVolumeChart" />
</ChartGroupLoader>
```

## State classes

The chart's outer div gets `scichart_initialized` once initialized and `scichart_rendered` once it has rendered;
`ChartGroupLoader` gets `scichart_group_initialized` and `scichart_group_rendered`. Override them with
`stateClassNames` (`{ initialized?: string; rendered?: string }`, an empty string adds no class); the defaults are
exported as `defaultChartStateClassNames` and `defaultGroupStateClassNames`.

## Other components

-   `SciChartNestedOverview` - an overview of the parent chart; place it in the default slot of a 2D chart.
-   `SciChartNestedLegend` (experimental) - places the parent chart's legend in its own div.
-   `SciChartMemoryDebugWrapper` - enables SciChart's memory debug mode, with a checkbox that mounts and unmounts its
    slot and a button that logs the object registry.
-   `DefaultFallback` - SciChart's own loader, the default fallback.

## Server-side rendering (Nuxt)

The components render their markup on the server and create charts only in the browser, on mount. The only code
that runs at import time is `configureSciChartDefaults`, which sets a few static defaults. Serve the wasm files from
the site root (`public/` in Nuxt).

## Type registration (SciChart v6)

A chart definition names its parts as strings - `{ type: "LineSeries" }` - so since SciChart v6 the Builder API
registers nothing on import. `SciChartDeclarative` registers every built-in type, so any definition works with no
setup, at the cost of bundling the whole type universe. To avoid that, use `SciChartVue` with an `initChart`
function, and call the Builder API there with only the types your definition names registered
(`registerNumericAxis()`, `registerSplineMountainSeries()`, ... from `scichart/Builder/register/*`).

## Useful Links

-   [Getting Started Guide](https://scichart.com/getting-started/scichart-javascript/)
-   [SciChart.js Documentation](https://www.scichart.com/documentation/js/current/intro/)
-   [Component API (Storybook)](https://abtsoftware.github.io/scichart-vue/)
-   [Community forums](https://scichart.com/questions)
-   [Stackoverflow tag](https://stackoverflow.com/tags/scichart)
-   [Contact Us (Technical support or sales)](https://scichart.com/contact-us)

## Developing scichart-vue

See [CONTRIBUTING.md](./CONTRIBUTING.md): `npm run lint && npm run typecheck && npm run build && npm test`.
The demos in `demos/` (`vite-vue`, `nuxt`) consume the built package from `lib/`.
