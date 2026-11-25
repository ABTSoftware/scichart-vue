import { expect, test, type Page } from "@playwright/test";
import { defaultChartStateClassNames as chart } from "../src/stateClassNames";

const TIMEOUT = 120_000;

const openStory = (page: Page, id: string) =>
    page.goto(`/iframe.html?viewMode=story&id=${id}`, { waitUntil: "domcontentloaded" });

test.beforeEach(async ({ page }) => {
    // SciChart reads this at module load, so it must be set before navigation
    await page.addInitScript(() => localStorage.setItem("IS_WEB_GPU", "0"));
});

test("SciChartNestedLegend places the parent chart's legend in its own div", async ({ page }) => {
    await openStory(page, "example-scichartnestedlegend--basic-nested-legend");

    await expect(page.locator(`.${chart.rendered} .scichart__legend-item`).first()).toBeAttached({ timeout: TIMEOUT });
});

test("SciChartNestedOverview renders a second chart inside the parent", async ({ page }) => {
    await openStory(page, "example-scichartoverview--basic-nested-overview");

    // the overview is a chart component of its own, nested in the parent's default slot
    await expect(page.locator(`.${chart.rendered} .${chart.rendered}`)).toHaveCount(1, { timeout: TIMEOUT });
});
