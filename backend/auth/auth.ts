import { randomBytes, createHash, timingSafeEqual, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import type { Express } from "express";
import type { Db } from "mongodb";
const derive = promisify(scrypt);
const digest = (v: string) => createHash("sha256").update(v).digest("hex");
export async function auth(app: Express, database: Db) {
  const users = database.collection<{
    _id: string;
    name: string;
    phone: string;
    salt: string;
    key: string;
  }>("users");
  const sessions = database.collection<{
    _id: string;
    user: string;
    expires: Date;
  }>("sessions");
  await sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
  const attempts = new Map<string, number>();
  setInterval(() => attempts.clear(), 60000).unref();
  app.post(["/api/register", "/api/login"], async (req, res) => {
    if (!req.is("application/json")) return void res.sendStatus(415);
    const register = req.path === "/api/register";
    const parsed = z
      .object({
        email: z.string().trim().toLowerCase().email().max(254),
        password: z.string().min(10).max(128),
        name: z.string().trim().max(80).optional(),
        companyName: z.string().trim().max(100).optional(),
        companyLogo: z
          .string()
          .max(100000)
          .regex(/^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/)
          .optional(),
        phone: z.string().max(25).optional(),
      })
      .safeParse(req.body);
    if (
      !parsed.success ||
      (register && (!parsed.data.name || !parsed.data.companyName))
    )
      return void res
        .status(400)
        .send("Check your details and use at least 10 password characters.");
    const { email, password, name, phone, companyName, companyLogo } =
      parsed.data;
    const count = (attempts.get(email) || 0) + 1;
    attempts.set(email, count);
    if (count > 10)
      return void res.status(429).send("Wait one minute before trying again.");
    const id = digest(email);
    const user = await users.findOne({ _id: id });
    const salt = user?.salt || randomBytes(16).toString("hex");
    const key = (await derive(password, salt, 64)) as Buffer;
    if (register) {
      const created = await users.updateOne(
        { _id: id },
        {
          $setOnInsert: {
            name: name!,
            phone: phone || "",
            salt,
            key: key.toString("hex"),
          },
        },
        { upsert: true },
      );
      if (!created.upsertedCount)
        return void res
          .status(409)
          .send("This email already has an account. Sign in instead.");
    } else if (!user || !timingSafeEqual(key, Buffer.from(user.key, "hex")))
      return void res.status(401).send("Email or password is incorrect.");
    await database
      .collection<{ _id: string; companyName?: string; companyLogo?: string }>(
        "workspaces",
      )
      .updateOne(
        { _id: id },
        {
          $setOnInsert: { version: 0, rows: [] },
          ...(companyName || companyLogo
            ? {
                $set: {
                  ...(companyName ? { companyName } : {}),
                  ...(companyLogo ? { companyLogo } : {}),
                },
              }
            : {}),
        },
        { upsert: true },
      );
    const token = randomBytes(32).toString("hex");
    const maxAge = 86400000;
    await sessions.insertOne({
      _id: digest(token),
      user: id,
      expires: new Date(Date.now() + maxAge),
    });
    res
      .cookie("svc", token, {
        secure: !!process.env.VERCEL,
        httpOnly: true,
        sameSite: "strict",
        maxAge,
      })
      .json({ name: user?.name || name });
  });
  app.use("/api/private", async (req, res, next) => {
    const token = req.headers.cookie?.match(/(?:^|; *)svc=([0-9a-f]{64})/)?.[1];
    const session =
      token &&
      (await sessions.findOne({
        _id: digest(token),
        expires: { $gt: new Date() },
      }));
    if (!session) return void res.sendStatus(401);
    res.locals.id = session.user;
    next();
  });
  app.post("/api/private/logout", async (req, res) => {
    const token = req.headers.cookie!.match(/(?:^|; *)svc=([0-9a-f]{64})/)![1];
    await sessions.deleteOne({ _id: digest(token) });
    res.clearCookie("svc").sendStatus(204);
  });
}
