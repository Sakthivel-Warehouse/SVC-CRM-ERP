import { test, expect } from "@playwright/test";
import { extras } from "../shared/modules";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
test.use({ channel: "msedge" });
test("SVC links, workspace tools and themes", async ({ page }) => {
  test.setTimeout(120000);
  const url = "http://127.0.0.1:4321/";
  let fixture = { rows: [], version: 0 };
  await page.route("**/api/data", (route) => {
    if (route.request().method() === "PUT")
      fixture = route.request().postDataJSON();
    return route.fulfill({ json: fixture });
  });
  await page.goto(url);
  await expect(page.locator(".bottom .connect a")).toHaveCount(4);
  await expect(page.locator(".bottom a[aria-label=Email]")).toHaveAttribute(
    "href",
    "mailto:siliconvalleylimited@gmail.com",
  );
  await expect(page.getByText(/small business/i)).toHaveCount(0);
  await page.goto(url + "?test#workspace");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await page.locator(".profile").click();
  await button("Night").click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/night/);
  await page.locator(".profile").click();
  await button("Day").click();
  await page.keyboard.press("Escape");
  for (const s of [
    ...extras,
    "Agents",
    "Vibe",
    "Forecasts",
    "MCP",
    "Analytics",
  ]) {
    await page.getByLabel("Find a module").fill(s);
    await button(s).click();
    await expect(page.locator("h1")).toHaveText(s);
    if (extras.includes(s)) {
      await page.locator(".content .primary").first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
    }
  }
});
test("local MCP tools", async () => {
  const client = new Client({ name: "test", version: "1" });
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["--import", "tsx", "backend/integrations/connector.ts"],
      }),
    );
    expect((await client.listTools()).tools).toHaveLength(2);
    for (const name of ["record_counts", "sales_forecast"])
      expect((await client.callTool({ name })).isError).toBeFalsy();
  } finally {
    await client.close();
  }
});
test("profile drawer controls and responsive sizing", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 960 });
  await page.goto("http://127.0.0.1:4321/#workspace");
  const open = () => page.getByLabel("Open profile").click();
  await open();
  const drawer = page.locator(".profileDrawer");
  await expect(drawer.getByText("Local Edition")).toBeVisible();
  await drawer.screenshot({ path: "test-results/profile.png" });
  await drawer.getByText("Upgrade", { exact: true }).click();
  await expect(drawer.getByText("Request upgrade details")).toHaveAttribute(
    "href",
    /^mailto:/,
  );
  await drawer.getByLabel("Lite").check();
  await drawer.getByLabel("Dismiss guide").click();
  await drawer.getByLabel("Teal", { exact: true }).click();
  await page.reload();
  await open();
  await expect(drawer.getByLabel("Lite")).toBeChecked();
  await expect(drawer.getByLabel("Dismiss guide")).toHaveCount(0);
  await expect(drawer.getByLabel("Teal", { exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.setViewportSize({ width: 375, height: 667 });
  expect(
    await drawer
      .locator(".accountScroll")
      .evaluate((e) => e.scrollWidth <= e.clientWidth),
  ).toBeTruthy();
  await drawer.getByText("My account").click();
  await expect(page.getByLabel("Display name")).toBeVisible();
});
