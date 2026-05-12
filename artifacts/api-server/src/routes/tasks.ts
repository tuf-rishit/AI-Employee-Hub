import { Router } from "express";
import { db, tasksTable, employeesTable, activityTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function enrichTask(task: typeof tasksTable.$inferSelect) {
  if (task.assignedTo) {
    const [emp] = await db.select().from(employeesTable).where(eq(employeesTable.id, task.assignedTo)).limit(1);
    return {
      ...task,
      createdAt: task.createdAt.toISOString(),
      assigneeName: emp?.name ?? null,
      assigneeImage: emp?.profileImage ?? null,
    };
  }
  return { ...task, createdAt: task.createdAt.toISOString(), assigneeName: null, assigneeImage: null };
}

router.get("/tasks", async (req, res) => {
  const { status, assignedTo, priority } = req.query as Record<string, string>;
  let rows = await db.select().from(tasksTable);
  if (status) rows = rows.filter(t => t.status === status);
  if (assignedTo) rows = rows.filter(t => t.assignedTo === parseInt(assignedTo));
  if (priority) rows = rows.filter(t => t.priority === priority);
  res.json(await Promise.all(rows.map(enrichTask)));
});

router.post("/tasks", async (req, res) => {
  const { title, description, assignedTo, priority, status, dueDate, tags } = req.body;
  if (!title) { res.status(400).json({ error: "Title required" }); return; }
  const [task] = await db.insert(tasksTable).values({
    title,
    description: description ?? null,
    assignedTo: assignedTo ? parseInt(assignedTo) : null,
    priority: priority ?? "medium",
    status: status ?? "pending",
    dueDate: dueDate ?? null,
    tags: tags ?? null,
  }).returning();
  await db.insert(activityTable).values({ type: "task", message: `Task "${title}" created`, employeeId: assignedTo ? parseInt(assignedTo) : null });
  res.status(201).json(await enrichTask(task));
});

router.get("/tasks/by-status", async (req, res) => {
  const all = await db.select().from(tasksTable);
  const enriched = await Promise.all(all.map(enrichTask));
  res.json({
    pending: enriched.filter(t => t.status === "pending"),
    ongoing: enriched.filter(t => t.status === "ongoing"),
    completed: enriched.filter(t => t.status === "completed"),
    cancelled: enriched.filter(t => t.status === "cancelled"),
  });
});

router.get("/tasks/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [task] = await db.select().from(tasksTable).where(eq(tasksTable.id, id)).limit(1);
  if (!task) { res.status(404).json({ error: "Not found" }); return; }
  res.json(await enrichTask(task));
});

router.patch("/tasks/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { title, description, assignedTo, priority, status, dueDate, tags } = req.body;
  const updateData: Record<string, unknown> = {};
  if (title) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (assignedTo !== undefined) updateData.assignedTo = assignedTo ? parseInt(assignedTo) : null;
  if (priority) updateData.priority = priority;
  if (status) updateData.status = status;
  if (dueDate !== undefined) updateData.dueDate = dueDate;
  if (tags !== undefined) updateData.tags = tags;
  const [task] = await db.update(tasksTable).set(updateData).where(eq(tasksTable.id, id)).returning();
  if (!task) { res.status(404).json({ error: "Not found" }); return; }
  if (status) {
    await db.insert(activityTable).values({ type: "task", message: `Task "${task.title}" moved to ${status}`, employeeId: task.assignedTo ?? null });
  }
  res.json(await enrichTask(task));
});

router.delete("/tasks/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(tasksTable).where(eq(tasksTable.id, id));
  res.status(204).send();
});

export default router;
