import { test, expect } from "@playwright/test";
test.use({ channel: "msedge" });
test("dashboard and lead lifecycle", async ({ page }) => {
  let fixture = { rows: [], version: 0 };
  await page.route("**/api/data", (route) => {
    if (route.request().method() === "PUT")
      fixture = route.request().postDataJSON();
    return route.fulfill({ json: fixture });
  });
  await page.goto("http://127.0.0.1:4321/#workspace");
  await expect(
    page.getByRole("heading", { level: 1, name: / overview$/ }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/dashboard.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  const id = "Test " + Date.now();
  await page.getByText("Quick create").click();
  await page.getByRole("button", { name: "Lead", exact: true }).click();
  await page.getByLabel("Name", { exact: true }).fill(id);
  await page.getByText("Save", { exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await page.getByText(id, { exact: false }).first().click({ timeout: 5000 });
  await page.getByTitle("Delete").click();
  await page.getByText("Confirm deletion").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Calendar", exact: true }).click();
  await expect(page.locator(".calendar>div")).toHaveCount(42);
});
test("conversion and pipeline drill down with isolated records", async ({
  page,
}) => {
  let state = { version: 0, rows: [] as any[] };
  await page.route("**/api/data", (route) => {
    if (route.request().method() === "PUT")
      state = route.request().postDataJSON();
    return route.fulfill({ json: state });
  });
  await page.goto("http://127.0.0.1:4321/#workspace");
  await page.getByText("Quick create").click();
  await page.getByRole("button", { name: "Lead", exact: true }).click();
  await page.getByLabel("Name", { exact: true }).fill("Alex Jones");
  await page.getByLabel("Company").fill("Orbit");
  await page.getByText("Save", { exact: true }).click();
  await page.getByText("Alex Jones").click();
  await page.getByText("Convert lead", { exact: true }).click();
  await page.getByLabel("Deal value").fill("5500");
  await page.getByText("Convert", { exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(state.rows.map((x) => x.type).sort()).toEqual([
    "Accounts",
    "Contacts",
    "Deals",
    "Leads",
  ]);
  await page.getByText("Pipeline value").click();
  await expect(page.getByText("Orbit opportunity")).toBeVisible();
});
