import { test, expect } from "@playwright/test";
test.use({ channel: "msedge" });
test("configure, save and restore industry modules", async ({ page }) => {
  let data = { rows: [], version: 0 };
  await page.route("**/api/data", (route) => {
    if (route.request().method() === "PUT")
      data = route.request().postDataJSON();
    return route.fulfill({ json: data });
  });
  await page.goto("http://127.0.0.1:4321/?setup#workspace");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByText("Default CRM", { exact: true }).waitFor();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  const click = (name: string) =>
    page.getByText(name, { exact: true }).first().click();
  await page.screenshot({ path: "test-results/setup.png" });
  await click("Industry CRM");
  await expect(page.locator(".sectorGrid button")).toHaveCount(10);
  await click("Real Estate");
  await expect(page.getByText("Properties", { exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await click("Change industry");
  await click("IT / SaaS");
  await page.screenshot({ path: "test-results/config.png" });
  await click("Licenses");
  await click("Add Module");
  await page.getByLabel("Module name").fill("Partner Reviews");
  await click("Add");
  await click("Launch My CRM");
  await expect(page.locator(".sectorHome")).toContainText("IT / SaaS CRM");
  await expect(page.locator(".sectorHome")).not.toContainText("Licenses");
  await page
    .locator("aside")
    .getByText("Subscriptions", { exact: true })
    .click();
  await click("Create");
  await page.getByLabel("Name", { exact: true }).fill("Annual plan");
  await click("Save");
  await expect(page.getByText("Annual plan")).toBeVisible();
  await page.getByTitle("Change CRM setup").click();
  await click("Default CRM");
  await expect(page.getByTitle("Change CRM setup")).toHaveText("Default CRM");
  await page.reload();
  await page.getByTitle("Change CRM setup").click();
  await click("Industry CRM");
  await expect(page.locator(".sectorGrid button")).toHaveCount(10);
  await click("Real Estate");
  await expect(page.getByText("Properties", { exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await click("Change industry");
  await click("IT / SaaS");
  await click("Launch My CRM");
  await page
    .locator("aside")
    .getByText("Subscriptions", { exact: true })
    .click();
  await expect(page.getByText("Annual plan")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
});

test("task board and campaign form", async ({ page }) => {
  const { seed } = await import("../shared/data");
  let data = { version: 0, rows: seed() };
  await page.route("**/api/data", (route) => {
    if (route.request().method() === "PUT")
      data = route.request().postDataJSON();
    return route.fulfill({ json: data });
  });
  await page.goto("http://127.0.0.1:4321/#workspace");
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Tasks");
  await click("Board");
  await page.getByLabel("Categorize by").selectOption("priority");
  await click("Save");
  await expect(page.locator(".lane").first()).toBeVisible();
  await click("Campaigns");
  await click("Create");
  await page.getByLabel("Campaign Name").fill("Launch");
  await page
    .getByRole("combobox", { name: "Type", exact: true })
    .selectOption("Email");
  await click("Save");
  await expect(page.getByText("Launch", { exact: true })).toBeVisible();
});

test("standard module controls in all ten industries", async ({ page }) => {
  test.setTimeout(120000);
  let state = { rows: [], version: 0 };
  await page.route("**/api/data", (route) => {
    if (route.request().method() === "PUT")
      state = route.request().postDataJSON();
    return route.fulfill({ json: state });
  });
  await page.goto("http://127.0.0.1:4321/?setup#workspace");
  const click = (name: string) =>
    page.getByText(name, { exact: true }).first().click();
  await click("Industry CRM");
  const buttons = page.locator(".standardChoices button");
  for (let i = 0; i < 10; i++) {
    await page.locator(".sectorGrid button").nth(i).click();
    await expect(buttons).toHaveCount(16);
    for (const b of await buttons.all()) {
      await b.click();
      await expect(b).toHaveAttribute("aria-pressed", "false");
    }
    await click("Contacts");
    await click("Launch My CRM");
    await expect(page.locator(".sectorHome")).toBeVisible();
    await page.reload();
    await expect(
      page.locator("aside").getByText("Contacts", { exact: true }),
    ).toBeVisible();
    await expect(
      page.locator("aside").getByText("Leads", { exact: true }),
    ).toHaveCount(0);
    await page.getByTitle("Change CRM setup").click();
    await click("Industry CRM");
    await page.locator(".sectorGrid button").nth(i).click();
    await expect(
      page.locator(".standardChoices [aria-pressed=true]"),
    ).toHaveText("Contacts");
    await click("Change industry");
  }
});
