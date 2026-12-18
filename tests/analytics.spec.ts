import { test, expect } from "@playwright/test";
import { seed } from "../shared/data";
test.use({ channel: "msedge", viewport: { width: 1440, height: 960 } });
test("analytics configuration, queue and product views", async ({ page }) => {
  await page.route("**/api/data", (r) =>
    r.fulfill({ json: { _id: "demo", version: 0, rows: seed() } }),
  );
  await page.goto("http://127.0.0.1:4321/#workspace");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click({ timeout: 6000 });
  await click("Analytics");
  await expect(page.locator(".widget")).toHaveCount(9);
  await page.screenshot({ path: "test-results/analytics.png" });
  await click("Create Dashboard");
  await page.getByLabel("Dashboard name").fill("Sales goals");
  await click("Create");
  await click("Add Component");
  await click("Lead generation target · This year");
  await page.getByTitle("Configure Lead generation target · This year").click();
  await page.getByLabel("Annual target").fill("1500");
  await click("Save target");
  await page.reload();
  await click("Analytics");
  await expect(page.getByText("Target 1500")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.setViewportSize({ width: 1440, height: 960 });
  await click("Workqueue");
  await expect(
    page.getByText("Open activities", { exact: false }).first(),
  ).toBeVisible();
  await click("Inventory");
  await click("Products");
  await click("Create");
  await click("Create a custom form page");
  await page.getByLabel("Form name").fill("Short form");
  await click("Manufacturer");
  await click("Save view");
  await expect(page.getByLabel("Manufacturer")).toHaveCount(0);
  await page.getByLabel("Form views").selectOption("Standard View");
  await expect(page.getByLabel("Manufacturer")).toBeVisible();
  await click("Client Script");
  await page.getByLabel("Require product code").check();
  await click("Close");
  await page.getByLabel("Product Name").fill("Notebook");
  await click("Save");
  await expect(page.getByRole("alert")).toContainText(
    "Product code is required",
  );
});
