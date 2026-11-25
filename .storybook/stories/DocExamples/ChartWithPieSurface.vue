<script setup lang="ts">
import { EColor, GradientParams, PieSegment, Point, SciChartPieSurface } from "scichart";
import { SciChartVue } from "scichart-vue";
import { chartStyle } from "./mountainChart";

const segment = (color: EColor, value: number, text: string, from: string, to: string, radiusAdjustment = 1) => {
    const pieSegment = new PieSegment({
        color,
        value,
        text,
        delta: value,
        colorLinearGradient: new GradientParams(new Point(0, 0), new Point(0, 1), [
            { color: from, offset: 0 },
            { color: to, offset: 1 }
        ])
    });
    pieSegment.radiusAdjustment = radiusAdjustment;
    return pieSegment;
};

const initChart = async (rootElement: string | HTMLDivElement) => {
    const sciChartPieSurface = await SciChartPieSurface.create(rootElement);

    sciChartPieSurface.pieSegments.add(
        segment(EColor.Green, 10, "Green", "#1D976C", "#93F9B9", 1.2),
        segment(EColor.Red, 20, "Red", "#DD5E89", "#F7BB97", 0.7),
        segment(EColor.Blue, 30, "Blue", "#2b2828", "#656565"),
        segment(EColor.Yellow, 40, "Yellow", "#F09819", "#EDDE5D")
    );

    // the returned result should contain at least a reference to the created surface as `sciChartSurface`
    return { sciChartSurface: sciChartPieSurface };
};
</script>

<template>
    <SciChartVue :init-chart="initChart" :style="chartStyle" />
</template>
