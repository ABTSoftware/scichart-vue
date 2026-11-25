<!-- Compile-time checks for SciChartVue typing; run by `npm run typecheck`, never executed -->
<script setup lang="ts">
import { SciChart3DSurface, SciChartSurface } from "scichart";
import { SciChartVue, useSciChartSurface } from "../../src";
import type { IInitResult, TResolvedReturnType } from "../../src";
import type { ShallowRef } from "vue";
import { assertType } from "./assertType";
import type { TExact } from "./assertType";

const init3D = async (rootElement: string | HTMLDivElement) => {
    const { sciChart3DSurface } = await SciChart3DSurface.create(rootElement);
    return { sciChartSurface: sciChart3DSurface, extra: 42 };
};

const init2D = async (rootElement: string | HTMLDivElement) => {
    const { sciChartSurface } = await SciChartSurface.create(rootElement);
    return { sciChartSurface };
};

const initWithoutSurface = async () => ({ surface: null });

type TInit3DResult = TResolvedReturnType<typeof init3D>;
assertType<TExact<TInit3DResult, { sciChartSurface: SciChart3DSurface; extra: number }>>();

// the surface context is a shallow ref of the init result, typed by the caller
const _context = useSciChartSurface<SciChart3DSurface, TInit3DResult>();
assertType<TExact<typeof _context, Readonly<ShallowRef<TInit3DResult | null>>>>();

const _untyped = useSciChartSurface();
assertType<TExact<typeof _untyped, Readonly<ShallowRef<IInitResult | null>>>>();
</script>

<template>
    <!-- the init result type follows initChart, extra fields included -->
    <SciChartVue
        :init-chart="init3D"
        :on-init="
            initResult => {
                assertType<TExact<typeof initResult.sciChartSurface, SciChart3DSurface>>();
                assertType<TExact<typeof initResult.extra, number>>();
                return () => undefined;
            }
        "
        :on-delete="({ extra }) => assertType<TExact<typeof extra, number>>()"
    />
    <SciChartVue
        :init-chart="init2D"
        @rendered="({ sciChartSurface }) => assertType<TExact<typeof sciChartSurface, SciChartSurface>>()"
    />
    <!-- @vue-expect-error initChart is required -->
    <SciChartVue />
    <!-- @vue-expect-error initChart must resolve to { sciChartSurface } -->
    <SciChartVue :init-chart="initWithoutSurface" />
</template>
