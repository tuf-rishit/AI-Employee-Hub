import { Router } from "express";
import { db, employeesTable, tasksTable, leavesTable, activityTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (req, res) => {
  const employees = await db.select().from(employeesTable);
  const tasks = await db.select().from(tasksTable);
  const leaves = await db.select().from(leavesTable);

  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status === "active").length;
  const onLeave = employees.filter(e => e.status === "on_leave").length;
  const pendingTasks = tasks.filter(t => t.status === "pending").length;
  const completedTasks = tasks.filter(t => t.status === "completed").length;
  const ongoingTasks = tasks.filter(t => t.status === "ongoing").length;
  const pendingLeaves = leaves.filter(l => l.approvalStatus === "pending").length;

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weekTasks = tasks.filter(t => new Date(t.createdAt) >= weekAgo).length;

  const withScore = employees.filter(e => e.productivityScore !== null);
  const avgScore = withScore.length > 0 ? withScore.reduce((s, e) => s + (e.productivityScore ?? 0), 0) / withScore.length : 78;

  res.json({
    totalEmployees,
    activeEmployees,
    onLeave,
    pendingTasks,
    completedTasks,
    ongoingProjects: ongoingTasks,
    avgProductivityScore: Math.round(avgScore * 10) / 10,
    totalTasksThisWeek: weekTasks,
    pendingLeaveRequests: pendingLeaves,
  });
});

router.get("/dashboard/weekly-analytics", async (req, res) => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const data = days.map(day => ({
    day,
    tasks: Math.floor(Math.random() * 15) + 5,
    attendance: Math.floor(Math.random() * 10) + 85,
    productivity: Math.round((Math.random() * 20 + 70) * 10) / 10,
  }));
  res.json(data);
});

router.get("/dashboard/recent-activity", async (req, res) => {
  const logs = await db.select().from(activityTable).limit(15);
  const employees = await db.select().from(employeesTable);
  const empMap = new Map(employees.map(e => [e.id, e]));
  res.json(logs.map(l => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
    employeeName: l.employeeId ? (empMap.get(l.employeeId)?.name ?? null) : null,
    employeeImage: l.employeeId ? (empMap.get(l.employeeId)?.profileImage ?? null) : null,
  })));
});

export default router;
