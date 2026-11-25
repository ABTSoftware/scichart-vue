<!-- Compile-time checks for SciChartDeclarative typing; run by `npm run typecheck`, never executed -->
<script setup lang="ts">
import { ESciChartSurfaceType } from "scichart";
import type {
    ISciChartSurfaceBase,
    SciChart3DSurface,
    SciChartPieSurface,
    SciChartPolarSurface,
    SciChartSurface
} from "scichart";
import { SciChartDeclarative } from "../../src";
import { assertType } from "./assertType";
import type { TExact } from "./assertType";

declare const jsonConfig: string;
</script>

<template>
    <SciChartDeclarative
        :config="{ type: ESciChartSurfaceType.Default3D, options: {} }"
        :on-init="({ sciChartSurface }) => assertType<TExact<typeof sciChartSurface, SciChart3DSurface>>()"
    />
    <SciChartDeclarative
        :config="{ type: ESciChartSurfaceType.Pie2D, options: {} }"
        :on-init="({ sciChartSurface }) => assertType<TExact<typeof sciChartSurface, SciChartPieSurface>>()"
    />
    <SciChartDeclarative
        :config="{ type: ESciChartSurfaceType.Polar2D, options: {} }"
        :on-init="({ sciChartSurface }) => assertType<TExact<typeof sciChartSurface, SciChartPolarSurface>>()"
    />
    <SciChartDeclarative
        :config="{ type: ESciChartSurfaceType.Default2D, options: {} }"
        :on-init="({ sciChartSurface }) => assertType<TExact<typeof sciChartSurface, SciChartSurface>>()"
    />
    <SciChartDeclarative
        :config="{}"
        :on-init="({ sciChartSurface }) => assertType<TExact<typeof sciChartSurface, SciChartSurface>>()"
    />
    <SciChartDeclarative
        :config="jsonConfig"
        :on-init="({ sciChartSurface }) => assertType<TExact<typeof sciChartSurface, ISciChartSurfaceBase>>()"
    />
    <!-- @init binds the same prop, with the same inference -->
    <SciChartDeclarative
        :config="{ type: ESciChartSurfaceType.Default3D, options: {} }"
        @init="({ sciChartSurface }) => assertType<TExact<typeof sciChartSurface, SciChart3DSurface>>()"
    />
    <SciChartDeclarative
        :config="{ type: ESciChartSurfaceType.Default3D, options: {} }"
        :on-rendered="
            ({ sciChartSurface }) => {
                sciChartSurface.camera.position;
                // @ts-expect-error 2D axes do not exist on a 3D surface
                sciChartSurface.xAxes;
            }
        "
    />
</template>
