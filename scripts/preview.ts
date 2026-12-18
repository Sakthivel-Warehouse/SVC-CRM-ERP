import { chromium } from "@playwright/test";
import { seed } from "../shared/data.ts";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(15000);
  page.on("pageerror", console.error);
  await page.route("**/api/data", (r) =>
    r.fulfill({ json: { rows: seed(), version: 0 } }),
  );
  await page.addInitScript(() => (localStorage.nameCRM = "SVC Demo"));
  await page.goto("http://127.0.0.1:4321/#workspace");
  await page.getByText("Sales overview").waitFor();
  for (const [nav, file] of [
    ["Dashboard", "overview"],
    ["Leads", "leads"],
    ["Deals", "board"],
    ["Calendar", "calendar"],
  ]) {
    await page.getByRole("button", { name: nav, exact: true }).click();
    if (nav === "Deals") await page.getByText("Board", { exact: true }).click();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "public/" + file + ".png" });
  }
  await page.goto("http://127.0.0.1:4321/?preview");
  await page.getByText("Create free account").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "test-results/home.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "test-results/mobile.png" });
  console.log(await page.evaluate(() => document.documentElement.scrollWidth));
} finally {
  await browser.close();
}
