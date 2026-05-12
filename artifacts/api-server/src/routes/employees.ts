import { Router } from "express";
import { db, employeesTable, activityTable } from "@workspace/db";
import { eq, and, ilike, or } from "drizzle-orm";
import crypto from "crypto";

const router = Router();

function hashPassword(p: string) {
  return crypto.createHash("sha256").update(p).digest("hex");
}

function toPublic(e: typeof employeesTable.$inferSelect) {
  const { passwordHash: _, ...safe } = e;
  return { ...safe, createdAt: safe.createdAt.toISOString() };
}

router.get("/employees", async (req, res) => {
  const { department, role, status, search } = req.query as Record<string, string>;
  let rows = await db.select().from(employeesTable);
  if (department) rows = rows.filter(e => e.department === department);
  if (role) rows = rows.filter(e => e.role === role);
  if (status) rows = rows.filter(e => e.status === status);
  if (search) {
    const s = search.toLowerCase();
    rows = rows.filter(e => e.name.toLowerCase().includes(s) || e.email.toLowerCase().includes(s));
  }
  res.json(rows.map(toPublic));
});

router.post("/employees", async (req, res) => {
  const { name, email, password, role, department, profileImage, phone, location, joinDate, salary } = req.body;
  if (!name || !email || !password || !role || !department) {
    res.status(400).json({ error: "Missing required fields" }); return;
  }
  const [existing] = await db.select().from(employeesTable).where(eq(employeesTable.email, email)).limit(1);
  if (existing) { res.status(400).json({ error: "Email already exists" }); return; }
  const [emp] = await db.insert(employeesTable).values({
    name, email,
    passwordHash: hashPassword(password),
    role: role as "admin" | "hr_manager" | "team_lead" | "employee",
    department,
    profileImage: profileImage ?? null,
    phone: phone ?? null,
    location: location ?? null,
    joinDate: joinDate ?? null,
    salary: salary ?? null,
    productivityScore: Math.floor(Math.random() * 40) + 60,
    xpPoints: Math.floor(Math.random() * 500),
  }).returning();
  await db.insert(activityTable).values({ type: "employee", message: `New employee ${name} joined ${department}`, employeeId: emp.id });
  res.status(201).json(toPublic(emp));
});

router.get("/employees/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, id)).limit(1);
  if (!emp) { res.status(404).json({ error: "Not found" }); return; }
  res.json(toPublic(emp));
});

router.patch("/employees/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, email, role, department, status, profileImage, phone, location, salary, productivityScore } = req.body;
  const updateData: Record<string, unknown> = {};
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  if (role) updateData.role = role;
  if (department) updateData.department = department;
  if (status) updateData.status = status;
  if (profileImage !== undefined) updateData.profileImage = profileImage;
  if (phone !== undefined) updateData.phone = phone;
  if (location !== undefined) updateData.location = location;
  if (salary !== undefined) updateData.salary = salary;
  if (productivityScore !== undefined) updateData.productivityScore = productivityScore;
  const [emp] = await db.update(employeesTable).set(updateData).where(eq(employeesTable.id, id)).returning();
  if (!emp) { res.status(404).json({ error: "Not found" }); return; }
  res.json(toPublic(emp));
});

router.delete("/employees/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(employeesTable).where(eq(employeesTable.id, id));
  res.status(204).send();
});

router.get("/employees/:id/activity", async (req, res) => {
  const id = parseInt(req.params.id);
  const logs = await db.select().from(activityTable).where(eq(activityTable.employeeId, id)).limit(20);
  res.json(logs.map(l => ({ ...l, createdAt: l.createdAt.toISOString(), employeeName: null, employeeImage: null })));
});

export default router;
