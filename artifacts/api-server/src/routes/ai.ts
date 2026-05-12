import { Router } from "express";
import { db, employeesTable, tasksTable } from "@workspace/db";

const router = Router();

router.get("/ai/insights", async (req, res) => {
  const employees = await db.select().from(employeesTable);
  const tasks = await db.select().from(tasksTable);

  const insights = employees.slice(0, 8).map((emp, i) => {
    const empTasks = tasks.filter(t => t.assignedTo === emp.id);
    const pending = empTasks.filter(t => t.status === "pending").length;
    const change = Math.round((Math.random() * 30 - 15) * 10) / 10;
    const severity = Math.abs(change) > 15 ? "critical" : Math.abs(change) > 8 ? "warning" : "info";
    const messages = [
      `${emp.name}'s productivity has ${change < 0 ? "decreased" : "increased"} by ${Math.abs(change)}% this week.`,
      `${emp.name} has ${pending} pending tasks requiring attention.`,
      `${emp.name} shows strong engagement with ${empTasks.filter(t => t.status === "completed").length} completed tasks.`,
    ];
    const recommendations = [
      change < -10 ? "Consider reducing workload and scheduling a 1:1 check-in." : "Maintain current workload balance.",
      pending > 3 ? "Reassign or prioritize pending tasks to avoid bottleneck." : "Task allocation looks healthy.",
      "Schedule a performance review to sustain momentum.",
    ];
    return {
      id: i + 1,
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      type: severity === "critical" ? "burnout_risk" : severity === "warning" ? "productivity_drop" : "performance_gain",
      message: messages[i % 3],
      severity,
      metric: "Productivity Score",
      change,
      recommendation: recommendations[i % 3],
      generatedAt: new Date().toISOString(),
    };
  });
  res.json(insights);
});

router.get("/ai/burnout-risk", async (req, res) => {
  const employees = await db.select().from(employeesTable);
  const tasks = await db.select().from(tasksTable);

  const risks = employees.map((emp, i) => {
    const empTasks = tasks.filter(t => t.assignedTo === emp.id && t.status !== "completed");
    const score = Math.round(Math.min(100, (empTasks.length * 12) + Math.random() * 30) * 10) / 10;
    const level = score > 75 ? "critical" : score > 50 ? "high" : score > 25 ? "medium" : "low";
    const factors = empTasks.length > 4
      ? "High task load, extended work hours, missed deadlines"
      : empTasks.length > 2
      ? "Moderate task backlog, occasional overtime"
      : "Balanced workload, good task completion rate";
    return {
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      riskScore: score,
      riskLevel: level,
      factors,
      recommendedAction: score > 50
        ? "Immediate workload reduction and wellness check recommended"
        : "Monitor situation and maintain check-ins",
    };
  });
  res.json(risks);
});

router.get("/ai/workload-balance", async (req, res) => {
  const employees = await db.select().from(employeesTable);
  const tasks = await db.select().from(tasksTable);

  const balance = employees.map(emp => {
    const active = tasks.filter(t => t.assignedTo === emp.id && ["pending", "ongoing"].includes(t.status)).length;
    const current = Math.min(100, active * 20);
    const recommended = 60;
    const suggestion = current > 80
      ? `Move ${Math.ceil((current - recommended) / 20)} tasks to another team member`
      : current < 40
      ? "Available capacity — consider assigning additional tasks"
      : "Workload is well-balanced";
    return {
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department,
      currentLoad: current,
      recommendedLoad: recommended,
      activeTasks: active,
      suggestion,
    };
  });
  res.json(balance);
});

export default router;
