import {
    MouseWheelZoomModifier,
    NumericAxis,
    SciChartJSDarkTheme,
    SciChartJSLightTheme,
    SciChartSurface,
    SplineMountainRenderableSeries,
    XyDataSeries,
    ZoomExtentsModifier,
    ZoomPanModifier
} from "scichart";

/** The init function most examples share: a spline mountain chart, plus a function that toggles its theme */
export const drawMountainChart = async (rootElement: string | HTMLDivElement) => {
    const { sciChartSurface, wasmContext } = await SciChartSurface.create(rootElement);

    sciChartSurface.xAxes.add(new NumericAxis(wasmContext));
    sciChartSurface.yAxes.add(new NumericAxis(wasmContext));

    sciChartSurface.renderableSeries.add(
        new SplineMountainRenderableSeries(wasmContext, {
            dataSeries: new XyDataSeries(wasmContext, {
                xValues: [1, 2, 3, 4],
                yValues: [1, 4, 7, 3]
            }),
            fill: "#3ca832",
            stroke: "#eb911c",
            strokeThickness: 4,
            opacity: 0.4
        })
    );

    sciChartSurface.chartModifiers.add(
        new ZoomPanModifier({ enableZoom: true }),
        new MouseWheelZoomModifier(),
        new ZoomExtentsModifier()
    );

    const toggleChartTheme = () => {
        sciChartSurface.applyTheme(
            sciChartSurface.themeProvider.isLightBackground ? new SciChartJSDarkTheme() : new SciChartJSLightTheme()
        );
    };

    // the returned result should contain at least a reference to the created surface
    return { sciChartSurface, toggleChartTheme };
};

export const chartStyle = { aspectRatio: 2, minWidth: "600px", minHeight: "300px" };
