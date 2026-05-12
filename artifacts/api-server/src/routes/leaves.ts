import { Router } from "express";
import { db, leavesTable, employeesTable, activityTable, notificationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function enrichLeave(leave: typeof leavesTable.$inferSelect) {
  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, leave.employeeId)).limit(1);
  return {
    ...leave,
    createdAt: leave.createdAt.toISOString(),
    employeeName: emp?.name ?? null,
    employeeImage: emp?.profileImage ?? null,
  };
}

router.get("/leaves", async (req, res) => {
  const { status, employeeId } = req.query as Record<string, string>;
  let rows = await db.select().from(leavesTable);
  if (status) rows = rows.filter(l => l.approvalStatus === status);
  if (employeeId) rows = rows.filter(l => l.employeeId === parseInt(employeeId));
  res.json(await Promise.all(rows.map(enrichLeave)));
});

router.post("/leaves", async (req, res) => {
  const { employeeId, leaveType, startDate, endDate, reason } = req.body;
  if (!employeeId || !leaveType || !startDate || !endDate) {
    res.status(400).json({ error: "Missing required fields" }); return;
  }
  const [leave] = await db.insert(leavesTable).values({
    employeeId: parseInt(employeeId),
    leaveType: leaveType as "sick" | "casual" | "paid" | "unpaid",
    startDate, endDate,
    reason: reason ?? null,
    approvalStatus: "pending",
    approvedBy: null,
  }).returning();
  const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, parseInt(employeeId))).limit(1);
  await db.insert(notificationsTable).values({ type: "leave", title: "New Leave Request", message: `${emp?.name ?? "Employee"} requested ${leaveType} leave from ${startDate} to ${endDate}`, isRead: false });
  await db.insert(activityTable).values({ type: "leave", message: `${emp?.name ?? "Employee"} submitted ${leaveType} leave request`, employeeId: parseInt(employeeId) });
  res.status(201).json(await enrichLeave(leave));
});

router.get("/leaves/balance", async (req, res) => {
  const employees = await db.select().from(employeesTable);
  const allLeaves = await db.select().from(leavesTable).where(eq(leavesTable.approvalStatus, "approved"));
  const balance = employees.map(emp => {
    const empLeaves = allLeaves.filter(l => l.employeeId === emp.id);
    return {
      employeeId: emp.id,
      employeeName: emp.name,
      sick: empLeaves.filter(l => l.leaveType === "sick").length,
      casual: empLeaves.filter(l => l.leaveType === "casual").length,
      paid: empLeaves.filter(l => l.leaveType === "paid").length,
      unpaid: empLeaves.filter(l => l.leaveType === "unpaid").length,
    };
  });
  res.json(balance);
});

router.get("/leaves/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [leave] = await db.select().from(leavesTable).where(eq(leavesTable.id, id)).limit(1);
  if (!leave) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichLeave(leave));
});

router.patch("/leaves/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { approvalStatus, approvedBy, reason } = req.body;
  const updateData: Record<string, unknown> = {};
  if (approvalStatus) updateData.approvalStatus = approvalStatus;
  if (approvedBy !== undefined) updateData.approvedBy = approvedBy;
  if (reason !== undefined) updateData.reason = reason;
  const [leave] = await db.update(leavesTable).set(updateData).where(eq(leavesTable.id, id)).returning();
  if (!leave) { res.status(404).json({ error: "Not found" }); return; }
  if (approvalStatus) {
    await db.insert(notificationsTable).values({ type: "leave", title: `Leave ${approvalStatus}`, message: `Your leave request has been ${approvalStatus}`, isRead: false, employeeId: leave.employeeId });
    await db.insert(activityTable).values({ type: "leave", message: `Leave request ${approvalStatus}`, employeeId: leave.employeeId });
  }
  res.json(await enrichLeave(leave));
});

router.delete("/leaves/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(leavesTable).where(eq(leavesTable.id, id));
  res.status(204).send();
});

export default router;
