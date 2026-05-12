import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/notifications", async (req, res) => {
  const notifs = await db.select().from(notificationsTable).limit(50);
  res.json(notifs.map(n => ({ ...n, createdAt: n.createdAt.toISOString() })));
});

router.patch("/notifications/:id/read", async (req, res) => {
  const id = parseInt(req.params.id);
  const [notif] = await db.update(notificationsTable).set({ isRead: true }).where(eq(notificationsTable.id, id)).returning();
  if (!notif) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...notif, createdAt: notif.createdAt.toISOString() });
});

router.patch("/notifications/read-all", async (req, res) => {
  await db.update(notificationsTable).set({ isRead: true });
  res.json({ status: "ok" });
});

export default router;
