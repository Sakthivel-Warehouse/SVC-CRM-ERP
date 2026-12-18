import type { Express } from "express";
import type { Db } from "mongodb";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
const name = z.string().trim().min(1).max(100),
  roll = name.transform((x) => x.toUpperCase()),
  dept = roll;
const person = z.object({
  name,
  dept,
  email: z.string().trim().toLowerCase().email(),
});
const amount = z.number().min(0).max(100000000),
  mark = z.number().min(0).max(100);
const file = z.object({
  type: z.enum(["image/jpeg", "image/png", "application/pdf"]),
  data: z
    .string()
    .max(5600000)
    .regex(/^[a-zA-Z0-9+/]+=*$/),
});
const action = z.discriminatedUnion("kind", [
  person.extend({
    kind: z.literal("student"),
    roll,
    section: roll,
    year: z.enum(["First year", "Second year", "Third year", "Final year"]),
  }),
  person.extend({ kind: z.literal("staff") }),
  z.object({
    kind: z.literal("marks"),
    roll,
    subject: roll,
    internal: mark,
    external: mark,
    cycle: mark,
  }),
  z.object({
    kind: z.literal("fees"),
    roll,
    tuition: amount,
    transport: amount,
    hostel: amount,
    other: amount,
    paid: amount,
  }),
  z.object({ kind: z.literal("assessment"), roll, title: name, file }),
  z.object({
    kind: z.literal("announcement"),
    dept,
    title: name,
    text: z.string().trim().min(1).max(8000),
  }),
  z.object({
    kind: z.literal("material"),
    dept,
    title: name,
    category: z.enum(["Question papers", "Important questions"]),
    text: z.string().max(8000),
    file: file.optional(),
  }),
  z.object({ kind: z.literal("review"), id: z.uuid() }),
]);
export async function campus(app: Express, db: Db) {
  const records = db.collection<any>("education");
  await records.createIndex({ user: 1 }, { unique: true, sparse: true });
  await records.createIndex(
    { school: 1, kind: 1, roll: 1, subject: 1 },
    {
      unique: true,
      partialFilterExpression: { kind: { $in: ["student", "marks", "fees"] } },
    },
  );
  const path = "/api/private/education";
  app.use(path, async (req, res, next) => {
    const user = res.locals.id;
    const member = await records.findOne({ user });
    res.locals.school = member?.school || user;
    res.locals.role = member?.kind || "admin";
    res.locals.member = member;
    next();
  });
  app.get(path, async (_, res) => {
    const { school, role, member } = res.locals;
    const all = await records
      .find(
        { school, ...(member ? { dept: member.dept } : {}) },
        { projection: { user: 0, school: 0, email: 0, "file.data": 0 } },
      )
      .sort({ created: -1 })
      .toArray();
    const students = all.filter((r) => r.kind === "student");
    const ranks = students
      .filter(
        (s) =>
          !member ||
          role === "staff" ||
          (s.year === member.year && s.section === member.section),
      )
      .flatMap((s) => {
        const marks = all.filter(
          (r) => r.kind === "marks" && r.roll === s.roll,
        );
        return marks.length
          ? [
              {
                name: s.name,
                roll: s.roll,
                year: s.year,
                section: s.section,
                dept: s.dept,
                score: marks.reduce(
                  (n, r) => n + r.internal + r.external + r.cycle,
                  0,
                ),
              },
            ]
          : [];
      });
    res.json({
      role,
      dept: member?.dept,
      ranks,
      items: all.filter(
        (r) =>
          role !== "student" ||
          r.roll === member.roll ||
          ["material", "announcement"].includes(r.kind),
      ),
    });
  });
  app.get(path + "/:id", async (req, res) => {
    const { school, role, member } = res.locals;
    const item = await records.findOne({
      _id: req.params.id,
      school,
      "file.data": { $exists: true },
    });
    if (
      !item ||
      (member &&
        (member.dept !== item.dept ||
          (role === "student" &&
            item.kind !== "material" &&
            item.roll !== member.roll)))
    )
      return void res.sendStatus(404);
    res
      .set({
        "Content-Type": item.file.type,
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "sandbox",
        "Content-Disposition":
          item.file.type === "application/pdf"
            ? 'attachment; filename="document.pdf"'
            : "inline",
      })
      .send(Buffer.from(item.file.data, "base64"));
  });
  app.post(path, async (req, res) => {
    const { school, role, member } = res.locals;
    const parsed = action.safeParse(req.body);
    if (!parsed.success)
      return void res.status(400).send("Check all fields and attachment size.");
    const a = parsed.data;
    if (
      role !== "admin" &&
      !(role === "staff" && ["review", "announcement"].includes(a.kind)) &&
      !(role === "student" && a.kind === "assessment" && a.roll === member.roll)
    )
      return void res.sendStatus(403);
    if ("file" in a && a.file) {
      const bytes = Buffer.from(a.file.data, "base64");
      const magic = {
        "image/jpeg": "ffd8ff",
        "image/png": "89504e470d0a1a0a",
        "application/pdf": "255044462d",
      }[a.file.type];
      if (!bytes.subarray(0, 8).toString("hex").startsWith(magic))
        return void res.status(400).send("Invalid file format.");
    }
    if (a.kind === "material" && !a.text.trim() && !a.file)
      return void res.status(400).send("Enter text or attach a file.");
    try {
      const base = { school, created: new Date() };
      if (a.kind === "student" || a.kind === "staff") {
        const user = createHash("sha256").update(a.email).digest("hex");
        if (
          user === school ||
          !(await db
            .collection<{ _id: string }>("users")
            .findOne({ _id: user }))
        )
          return void res
            .status(400)
            .send("Use another registered SVC account.");
        await records.insertOne({ ...base, ...a, user, _id: randomUUID() });
      } else if (a.kind === "review") {
        const result = await records.updateOne(
          {
            school,
            _id: a.id,
            kind: "assessment",
            ...(member ? { dept: member.dept } : {}),
          },
          { $set: { verified: true } },
        );
        if (!result.matchedCount) return void res.sendStatus(404);
      } else if (a.kind === "material" || a.kind === "announcement") {
        if (member && member.dept !== a.dept) return void res.sendStatus(403);
        await records.insertOne({ ...base, ...a, _id: randomUUID() });
      } else {
        const student = await records.findOne({
          school,
          kind: "student",
          roll: a.roll,
        });
        if (!student) return void res.sendStatus(404);
        const row = { ...base, ...a, dept: student.dept };
        if (a.kind === "assessment")
          await records.insertOne({ ...row, _id: randomUUID() });
        else
          await records.updateOne(
            {
              school,
              kind: a.kind,
              roll: a.roll,
              ...(a.kind === "marks" ? { subject: a.subject } : {}),
            },
            { $set: row, $setOnInsert: { _id: randomUUID() } },
            { upsert: true },
          );
      }
      res.sendStatus(204);
    } catch (e: any) {
      if (e.code !== 11000) throw e;
      res
        .status(409)
        .send("Account already linked or roll number already used.");
    }
  });
}
