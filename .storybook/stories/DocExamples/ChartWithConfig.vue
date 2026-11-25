<script setup lang="ts">
import { EAxisType, EChart2DModifierType, ESeriesType } from "scichart";
import type { ISciChart2DDefinition } from "scichart";
import { SciChartDeclarative } from "scichart-vue";
import { chartStyle } from "./mountainChart";

// typed, so the enums keep their literal types; SciChartDeclarative infers a 2D surface from it
const config: ISciChart2DDefinition = {
    xAxes: [{ type: EAxisType.NumericAxis }],
    yAxes: [{ type: EAxisType.NumericAxis }],
    series: [
        {
            type: ESeriesType.SplineMountainSeries,
            options: { fill: "#3ca832", stroke: "#eb911c", strokeThickness: 4, opacity: 0.4 },
            xyData: { xValues: [1, 2, 3, 4], yValues: [1, 4, 7, 3] }
        }
    ],
    modifiers: [
        { type: EChart2DModifierType.ZoomPan, options: { enableZoom: true } },
        { type: EChart2DModifierType.MouseWheelZoom },
        { type: EChart2DModifierType.ZoomExtents }
    ]
};
</script>

<template>
    <SciChartDeclarative :config="config" :style="chartStyle" />
</template>
