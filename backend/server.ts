import { campus } from "./education/campus.ts";
import {
  standardModules,
  validModule,
  sectors,
  type Setup,
} from "../shared/industry.ts";
import { auth } from "./auth/auth.ts";
import express from "express";
import { MongoClient } from "mongodb";
import { z } from "zod";
import { seed, types, type Row } from "../shared/data.ts";
const hosted = !!process.env.VERCEL;
if (hosted && !process.env.MONGODB_URI) throw Error("Configure MONGODB_URI");
const client = new MongoClient(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27187",
  { serverSelectionTimeoutMS: 15000 },
);
const db = client
  .db(process.env.CRM_DB || "svm_crm")
  .collection<{ _id: string; setup?: Setup; rows: Row[]; version: number }>(
    "workspaces",
  );
if (!hosted)
  await db.updateOne(
    { _id: "solo" },
    { $setOnInsert: { rows: seed(), version: 0 } },
    { upsert: true },
  );
const app = express();
app.use((req, res, next) => {
  if (
    (!hosted && !["localhost", "127.0.0.1"].includes(req.hostname)) ||
    req.headers["sec-fetch-site"] === "cross-site"
  )
    return void res.sendStatus(403);
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: hosted ? "4mb" : "6mb" }));
await auth(app, client.db(db.dbName));
await campus(app, client.db(db.dbName));
app.get(
  hosted ? ["/api/private/data"] : ["/api/data", "/api/private/data"],
  async (_, res) => {
    const member =
      res.locals.id &&
      (await client
        .db(db.dbName)
        .collection("education")
        .findOne({ user: res.locals.id }));
    res.json({
      ...(await db.findOne({ _id: res.locals.id || "solo" })),
      campusMember: !!member,
    });
  },
);
const s = z.string().max(300);
const shape = z.object({
  setup: z
    .object({
      industry: z.string().refine((t) => !t || Object.hasOwn(sectors, t)),
      hidden: z
        .array(z.enum(standardModules))
        .max(standardModules.length)
        .optional(),
      modules: z.array(z.string().refine(validModule)).max(100),
      custom: z.array(z.string().refine(validModule)).max(80),
    })
    .optional(),
  version: z.number().int(),
  rows: z.array(
    z.object({
      type: z.string().refine((t) => types.includes(t) || validModule(t)),
      name: s.trim().min(1),
      id: z.uuid(),
      company: s,
      phone: s,
      email: s,
      status: s,
      source: s,
      amount: z.number().nonnegative(),
      date: z.iso.date(),
      time: s,
      notes: z.string().max(5000),
      sample: z.boolean(),
      details: z
        .record(
          z.string().regex(/^[a-zA-Z][a-zA-Z0-9]{0,48}$/),
          z.string().max(100000),
        )
        .refine((d) =>
          Object.entries(d).every(
            ([k, v]) =>
              v.length <= (k === "lines" ? 100000 : k === "terms" ? 5000 : 300),
          ),
        )
        .optional(),
      image: z
        .string()
        .max(100000)
        .regex(/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/)
        .optional(),
    }),
  ),
});
app.put(
  hosted ? ["/api/private/data"] : ["/api/data", "/api/private/data"],
  async (req, res) => {
    const result = shape.safeParse(req.body);
    if (!result.success) return void res.sendStatus(400);
    const { rows, version } = result.data;
    const update = await db.updateOne(
      { _id: res.locals.id || "solo", version },
      {
        $set: result.data.setup ? { rows, setup: result.data.setup } : { rows },
        $inc: { version: 1 },
      },
    );
    res.sendStatus(update.matchedCount ? 200 : 409);
  },
);
export default app;
if (!hosted) {
  app.use(express.static("dist"));
  app.listen(4321, "127.0.0.1", () =>
    console.log("SVC CRM http://127.0.0.1:4321"),
  );
}
