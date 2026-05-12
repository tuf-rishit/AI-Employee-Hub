import { Router } from "express";
import { db, attendanceTable, employeesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function enrichAttendance(a: typeof attendanceTable.$inferSelect) {
  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, a.employeeId)).limit(1);
  return { ...a, createdAt: a.createdAt.toISOString(), employeeName: emp?.name ?? null, employeeImage: emp?.profileImage ?? null };
}

router.get("/attendance", async (req, res) => {
  const { employeeId, month, year } = req.query as Record<string, string>;
  let rows = await db.select().from(attendanceTable);
  if (employeeId) rows = rows.filter(a => a.employeeId === parseInt(employeeId));
  if (month && year) rows = rows.filter(a => {
    const d = new Date(a.date);
    return d.getMonth() + 1 === parseInt(month) && d.getFullYear() === parseInt(year);
  });
  res.json(await Promise.all(rows.map(enrichAttendance)));
});

router.post("/attendance", async (req, res) => {
  const { employeeId, date, clockIn, status } = req.body;
  if (!employeeId || !date || !clockIn) { res.status(400).json({ error: "Missing required fields" }); return; }
  const [record] = await db.insert(attendanceTable).values({
    employeeId: parseInt(employeeId),
    date, clockIn,
    status: status ?? "present",
    clockOut: null,
    totalHours: null,
  }).returning();
  res.status(201).json(await enrichAttendance(record));
});

router.patch("/attendance/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { clockOut, totalHours, status } = req.body;
  const updateData: Record<string, unknown> = {};
  if (clockOut) updateData.clockOut = clockOut;
  if (totalHours !== undefined) updateData.totalHours = totalHours;
  if (status) updateData.status = status;
  const [record] = await db.update(attendanceTable).set(updateData).where(eq(attendanceTable.id, id)).returning();
  if (!record) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichAttendance(record));
});

router.get("/attendance/stats", async (req, res) => {
  const all = await db.select().from(attendanceTable);
  const present = all.filter(a => a.status === "present").length;
  const absent = all.filter(a => a.status === "absent").length;
  const onLeave = all.filter(a => a.status === "on_leave").length;
  const withHours = all.filter(a => a.totalHours !== null && a.totalHours !== undefined);
  const avgHours = withHours.length > 0 ? withHours.reduce((s, a) => s + (a.totalHours ?? 0), 0) / withHours.length : 8;
  const total = present + absent + onLeave;
  res.json({
    totalPresent: present,
    totalAbsent: absent,
    totalOnLeave: onLeave,
    avgHoursPerDay: Math.round(avgHours * 10) / 10,
    attendanceRate: total > 0 ? Math.round((present / total) * 100 * 10) / 10 : 95,
  });
});

export default router;
