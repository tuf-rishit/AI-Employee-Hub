import { Router } from "express";
import { db, employeesTable, tasksTable, leavesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/analytics/productivity", async (req, res) => {
  const employees = await db.select().from(employeesTable);
  const tasks = await db.select().from(tasksTable);
  const data = employees.map(emp => {
    const empTasks = tasks.filter(t => t.assignedTo === emp.id);
    const completed = empTasks.filter(t => t.status === "completed").length;
    return {
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      score: emp.productivityScore ?? 75,
      tasksCompleted: completed,
      hoursWorked: Math.round((Math.random() * 10 + 35) * 10) / 10,
      trend: Math.round((Math.random() * 20 - 10) * 10) / 10,
    };
  });
  res.json(data);
});

router.get("/analytics/department", async (req, res) => {
  const employees = await db.select().from(employeesTable);
  const tasks = await db.select().from(tasksTable);
  const leaves = await db.select().from(leavesTable);

  const deptMap = new Map<string, typeof employees>();
  for (const emp of employees) {
    if (!deptMap.has(emp.department)) deptMap.set(emp.department, []);
    deptMap.get(emp.department)!.push(emp);
  }

  const data = Array.from(deptMap.entries()).map(([dept, emps]) => {
    const ids = emps.map(e => e.id);
    const deptTasks = tasks.filter(t => t.assignedTo !== null && ids.includes(t.assignedTo!));
    const completed = deptTasks.filter(t => t.status === "completed").length;
    const onLeave = emps.filter(e => e.status === "on_leave").length;
    const withScore = emps.filter(e => e.productivityScore !== null);
    const avg = withScore.length > 0 ? withScore.reduce((s, e) => s + (e.productivityScore ?? 0), 0) / withScore.length : 75;
    return {
      department: dept,
      employeeCount: emps.length,
      avgProductivity: Math.round(avg * 10) / 10,
      tasksCompleted: completed,
      onLeave,
    };
  });
  res.json(data);
});

router.get("/analytics/leave-trends", async (req, res) => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const data = months.map(month => ({
    month,
    sick: Math.floor(Math.random() * 5) + 1,
    casual: Math.floor(Math.random() * 8) + 2,
    paid: Math.floor(Math.random() * 6) + 1,
    unpaid: Math.floor(Math.random() * 3),
  }));
  res.json(data);
});

export default router;
