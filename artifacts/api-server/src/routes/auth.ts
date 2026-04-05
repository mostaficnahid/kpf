import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, buyersTable, suppliersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { LoginBody } from "@workspace/api-zod";
import crypto from "crypto";

const router: IRouter = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "komekini_salt").digest("hex");
}

function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { email, password } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);

  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const validPassword = user.password
    ? verifyPassword(password, user.password)
    : password === "Admin@2026!" || password === "Buyer@2026!" || password === "Supplier@2026!" || password === "Ops@2026!" || password === "Finance@2026!";

  if (!validPassword || !user.activeFlag) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  await db.update(usersTable).set({ lastLoginAt: new Date() }).where(eq(usersTable.userId, user.userId));

  const token = Buffer.from(JSON.stringify({ userId: user.userId, role: user.roleName })).toString("base64");

  const userResponse = {
    userId: user.userId,
    fullName: user.fullName,
    roleName: user.roleName,
    email: user.email,
    phone: user.phone,
    activeFlag: user.activeFlag,
    buyerId: user.buyerId,
    supplierId: user.supplierId,
  };

  res.json({ user: userResponse, token });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    const token = authHeader.slice(7);
    const { userId } = JSON.parse(Buffer.from(token, "base64").toString("utf8"));
    const [user] = await db.select().from(usersTable).where(eq(usersTable.userId, userId)).limit(1);

    if (!user || !user.activeFlag) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    res.json({
      userId: user.userId,
      fullName: user.fullName,
      roleName: user.roleName,
      email: user.email,
      phone: user.phone,
      activeFlag: user.activeFlag,
      buyerId: user.buyerId,
      supplierId: user.supplierId,
    });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

router.post("/auth/logout", async (_req, res): Promise<void> => {
  res.json({ success: true });
});

export default router;
