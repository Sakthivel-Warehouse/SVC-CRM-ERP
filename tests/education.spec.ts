import { test, expect } from "@playwright/test";
import { randomUUID, createHash } from "node:crypto";
import { MongoClient } from "mongodb";
test.use({ channel: "msedge" });
test("private education roles and records", async ({ browser }) => {
  const url = "http://127.0.0.1:4321/",
    api = url + "api/private/education";
  const ids: string[] = [];
  const register = async () => {
    const ctx = await browser.newContext();
    const email = randomUUID() + "@example.invalid";
    ids.push(createHash("sha256").update(email).digest("hex"));
    expect(
      (
        await ctx.request.post(url + "api/register", {
          data: {
            email,
            name: "Test",
            companyName: "College",
            password: randomUUID(),
          },
        })
      ).ok(),
    ).toBeTruthy();
    return {
      ctx,
      email,
      post: async (data: object) =>
        (await ctx.request.post(api, { data })).status(),
      get: async () => (await ctx.request.get(api)).json(),
    };
  };
  try {
    const owner = await register(),
      student = await register(),
      staff = await register();
    const p = await owner.ctx.newPage();
    await p.goto(url + "#account");
    await p.getByText("Industry CRM", { exact: true }).click();
    await p.getByText("Education", { exact: true }).click();
    await p.getByText("Launch My CRM").click();
    await p.getByText("Open Education portal").click();
    await p.getByText("+ Link account").click();
    await p.getByLabel("Full name").fill("Asha");
    await p.getByLabel("Registered SVC email").fill(student.email);
    await p.getByLabel("Roll number").fill("100");
    await p.getByText("Save", { exact: true }).click();
    await expect(p.getByText("Asha")).toBeVisible();
    expect(
      await owner.post({
        kind: "staff",
        email: staff.email,
        dept: "CSE",
        name: "Teacher",
      }),
    ).toBe(204);
    const marks = {
      kind: "marks",
      roll: "100",
      internal: 23,
      external: 67,
      cycle: 90,
      subject: "Math",
    };
    const fees = {
      kind: "fees",
      roll: "100",
      tuition: 300,
      transport: 20,
      hostel: 40,
      other: 10,
      paid: 100,
    };
    for (const a of [
      marks,
      fees,
      {
        kind: "material",
        category: "Question papers",
        dept: "CSE",
        title: "Paper",
        text: "Question",
      },
    ]) {
      expect(await owner.post(a)).toBe(204);
      expect(await student.post(a)).toBe(403);
      expect(await staff.post(a)).toBe(403);
    }
    expect(
      await staff.post({
        kind: "announcement",
        dept: "ECE",
        title: "Hi",
        text: "Hello",
      }),
    ).toBe(403);
    expect(
      await student.post({
        kind: "assessment",
        roll: "100",
        title: "Math",
        file: {
          type: "application/pdf",
          data: Buffer.from("%PDF-1.4").toString("base64"),
        },
      }),
    ).toBe(204);
    const assessment = (await staff.get()).items.find(
      (i: any) => i.kind === "assessment",
    );
    expect(await student.post({ kind: "review", id: assessment._id })).toBe(
      403,
    );
    const staffPage = await staff.ctx.newPage();
    await staffPage.goto(url + "#account");
    await staffPage.getByText("Assessments", { exact: true }).click();
    await staffPage.getByText("Open and verify").click();
    await expect(staffPage.getByText(/Verified/)).toBeVisible();
    const sp = await student.ctx.newPage();
    await sp.goto(url + "#account");
    await sp.getByText("Assessments", { exact: true }).click();
    await expect(sp.getByText(/Verified/)).toBeVisible();
    await sp.getByText("Fees pending").click();
    await expect(sp.getByText(/270.00/)).toBeVisible();
    await sp.getByText("Marks", { exact: true }).click();
    await expect(sp.getByText("67", { exact: true })).toBeVisible();
    await expect(sp.getByText("Edit", { exact: true })).toHaveCount(0);
  } finally {
    const c = new MongoClient(
      process.env.MONGODB_URI || "mongodb://127.0.0.1:27187",
    );
    const db = c.db(process.env.CRM_DB || "svm_crm");
    try {
      if (ids.length) {
        await db.collection("education").deleteMany({ school: ids[0] });
        await db.collection("sessions").deleteMany({ user: { $in: ids } });
        for (const t of ["users", "workspaces"])
          await db
            .collection<{ _id: string }>(t)
            .deleteMany({ _id: { $in: ids } });
      }
    } finally {
      await c.close();
    }
  }
});
