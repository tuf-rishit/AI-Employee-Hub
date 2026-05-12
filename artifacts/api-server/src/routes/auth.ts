import { Router } from "express";
import { db, employeesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password required" });
    return;
  }
  const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.email, email)).limit(1);
  if (!employee || employee.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const token = Buffer.from(`${employee.id}:${employee.email}`).toString("base64");
  const { passwordHash: _, ...safe } = employee;
  res.json({
    token,
    employee: {
      ...safe,
      createdAt: safe.createdAt.toISOString(),
      joinDate: safe.joinDate ?? null,
    },
  });
});

router.get("/auth/me", async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) { res.status(401).json({ error: "Unauthorized" }); return; }
  const token = auth.replace("Bearer ", "");
  const decoded = Buffer.from(token, "base64").toString("utf-8");
  const [idStr] = decoded.split(":");
  const id = parseInt(idStr);
  if (isNaN(id)) { res.status(401).json({ error: "Unauthorized" }); return; }
  const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, id)).limit(1);
  if (!employee) { res.status(401).json({ error: "Not found" }); return; }
  const { passwordHash: _, ...safe } = employee;
  res.json({ ...safe, createdAt: safe.createdAt.toISOString() });
});

export default router;
