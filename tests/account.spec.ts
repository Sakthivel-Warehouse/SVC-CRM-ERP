import { test, expect } from "@playwright/test";
import { MongoClient } from "mongodb";
import { createHash, randomUUID } from "node:crypto";
test.use({ channel: "msedge" });
test("SVC registration, sign out and returning account", async ({ page }) => {
  test.setTimeout(105000);
  const email = randomUUID() + "@example.invalid";
  const password = randomUUID();
  const id = createHash("sha256").update(email).digest("hex");
  const url = "http://127.0.0.1:4321/";
  await page.goto(url);
  await page.getByText("Watch overview").click();
  await expect(page.locator(".tour .frame img")).toHaveJSProperty(
    "complete",
    true,
  );
  await page.getByLabel("Close tour").click();
  await page.getByLabel("Full name").fill("Preview Tester");
  await page.getByLabel("Company name").fill("Northwind Studio");
  await page.getByLabel(/Company logo/).setInputFiles("public/logo.png");
  await expect(page.getByAltText("Company logo preview")).toBeVisible();
  const credentials = async () => {
    await page.getByLabel("Email address").fill(email);
    await page.locator("input[name=password]").fill(password);
  };
  try {
    await credentials();
    await page.getByText("Create free account").click();
    await page
      .getByText("Default CRM", { exact: true })
      .click({ timeout: 25000 });
    await expect(
      page.getByRole("heading", { name: "Sales overview" }),
    ).toBeVisible({ timeout: 25000 });
    await expect(page.getByText("No records to show")).toBeVisible({
      timeout: 25000,
    });
    const btn = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const products = async () => {
      await page.getByLabel("Find a module").fill("Products");
      await btn("Products").click();
    };
    await products();
    await btn("Create").click();
    await page.getByLabel("Product Name").fill("Test Monitor");
    await page.getByLabel("Product Code").fill("MON-1");
    await page.getByLabel("Unit Price").fill("7999");
    await page.getByLabel("Quantity in Stock").fill("35");
    await page
      .getByLabel("Upload product image")
      .setInputFiles("public/logo.png");
    await expect(page.getByAltText("Product", { exact: true })).toBeVisible();
    await page.locator(".recordPage").evaluate((e) => (e.scrollTop = 0));
    await page.screenshot({ path: "test-results/editor.png" });
    await btn("Save and New").click();
    await expect(page.getByLabel("Product Name")).toHaveValue("");
    await btn("Cancel").click();
    await page.reload();
    await products();
    await page.getByText("Test Monitor").click();
    await expect(page.getByLabel("Quantity in Stock")).toHaveValue("35");
    await expect(page.getByAltText("Product", { exact: true })).toBeVisible();
    await btn("Cancel").click();
    await btn("Import").click();
    const csv = (code: string) =>
      page.locator(".importer input[type=file]").setInputFiles({
        name: "stock.csv",
        mimeType: "text/csv",
        buffer: Buffer.from(
          'Product Name,Product Code,Unit Price,Quantity in Stock,Description\n"Desk, large",' +
            code +
            ",2500,8,Test",
        ),
      });
    await csv("MON-1");
    await expect(page.getByRole("alert")).toContainText(
      "Duplicate product code",
    );
    await csv("DESK-1");
    await btn("Import 1 record").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.reload();
    await products();
    await page.getByText("Desk, large").click();
    await expect(page.getByLabel("Unit Price")).toHaveValue("2500");
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page
        .locator(".recordPage")
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    ).toBeTruthy();
    await page.setViewportSize({ width: 1280, height: 800 });
    await btn("Cancel").click();
    await page.getByLabel("Find a module").fill("Purchase Orders");
    await btn("Purchase Orders").click();
    await btn("Create").click();
    await page.getByLabel("PO Number").fill("PO-001");
    await page.getByLabel("Subject").fill("Office equipment");
    await page.getByLabel("Vendor Name").fill("Supply Co");
    await page.getByLabel("Billing City").fill("Chennai");
    await btn("Copy Address → Shipping").click();
    await expect(page.getByLabel("Shipping City")).toHaveValue("Chennai");
    await page.getByLabel("Product 1").fill("Test Monitor");
    await expect(page.getByLabel("Unit Price 1")).toHaveValue("7999");
    await page.getByLabel("Quantity 1").fill("2");
    await page.getByLabel("Discount 1").fill("998");
    await page.getByLabel("Tax (%) 1").fill("10");
    await btn("Add row").click();
    await page.getByLabel("Product 2").fill("Desk, large");
    await page.getByLabel("Adjustment").fill("-100");
    await expect(page.locator(".poTotals output").last()).toHaveText(
      "18900.00",
    );
    await page.getByLabel("Terms and Conditions").fill("Payment on delivery");
    await btn("Save").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.reload();
    await page.getByLabel("Find a module").fill("Purchase Orders");
    await btn("Purchase Orders").click();
    await page.getByText("Office equipment").click();
    await expect(page.getByLabel("Shipping City")).toHaveValue("Chennai");
    await expect(page.getByLabel("Terms and Conditions")).toHaveValue(
      "Payment on delivery",
    );
    await expect(page.locator(".poTotals output").last()).toHaveText(
      "18900.00",
    );
    await page.screenshot({ path: "test-results/purchase.png" });
    await btn("Cancel").click();
    await page.getByText("Sign out").click();
    await expect(page.getByText("Watch overview")).toBeVisible({
      timeout: 25000,
    });
    expect((await page.request.get(url + "api/private/data")).status()).toBe(
      401,
    );
    await page.locator(".actions button").first().click();
    await credentials();
    await page.locator(".join .cta").click();
    await expect(
      page.getByRole("heading", { name: "Sales overview" }),
    ).toBeVisible({ timeout: 25000 });
    await expect(page.locator(".profile")).toContainText("Northwind Studio");
    await expect(page.locator(".companyAvatar")).toHaveJSProperty(
      "complete",
      true,
    );
  } finally {
    const client = new MongoClient(
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27187",
    );
    const db = client.db(process.env.CRM_DB || "svm_crm");
    try {
      await db.collection("sessions").deleteMany({ user: id });
      for (const c of ["users", "workspaces"])
        await db.collection<{ _id: string }>(c).deleteOne({ _id: id });
    } finally {
      await client.close();
    }
  }
});
