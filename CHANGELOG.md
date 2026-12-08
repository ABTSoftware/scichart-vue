# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.2]

### Changed

- Improve the npm README badges and WASM copy instructions.

## [0.1.1]

### Fixed

- Install the preview using the `beta` npm tag.

## [0.1.0]

Initial preview: the official Vue 3 wrapper for SciChart.js 6, with the components, lifecycle and semantics of
scichart-react 2.3.

### Added

-   `SciChartVue` - a chart from an initialization function (`initChart`), generic over the surface and init result
    types, with `#fallback` and default slots and attribute fallthrough to its outer div.
-   `SciChartDeclarative` - a chart from a Builder API config; the surface type follows the config's `type`.
    The only module that bundles the Builder API.
-   Lifecycle callbacks `onInit`, `onRendered`, `onDelete`, `onInitError` as function props, so `@init` works and
    cleanups returned from `onInit`/`onRendered` run on unmount; `IInitResult.destructor` for what `initChart`
    created. Unmount order: chart root removed, then rendered cleanup, init cleanup, `onDelete`, `destructor`, group
    removal, `surface.delete()`.
-   `SciChartGroup` and `ChartGroupLoader` - groups of charts at any depth, with `onInit`/`onRendered`/`onDelete`/
    `onInitError` over every chart and one shared fallback.
-   State classes `scichart_initialized`/`scichart_rendered` and `scichart_group_initialized`/
    `scichart_group_rendered`, overridable with `stateClassNames`.
-   `SciChartNestedOverview`, `SciChartNestedLegend` (experimental), `SciChartMemoryDebugWrapper`, `DefaultFallback`.
-   `SciChartSurfaceContext` and `SciChartGroupContext` injection keys, with `useSciChartSurface()` and
    `useSciChartGroup()`.
-   `configureSciChartDefaults`, the only side-effect module: sets the `/scichart.wasm` default only while the app
    has not configured wasm loading.
-   ESM-only package with one module per component (`scichart-vue/<Component>` deep imports), types included.

[Unreleased]: https://github.com/ABTSoftware/scichart-vue/compare/v0.1.2...HEAD
[0.1.2]: https://github.com/ABTSoftware/scichart-vue/releases/tag/v0.1.2
[0.1.1]: https://github.com/ABTSoftware/scichart-vue/releases/tag/v0.1.1
[0.1.0]: https://github.com/ABTSoftware/scichart-vue/releases/tag/v0.1.0
