import { Router, type IRouter } from "express";
import { db, reportingSnapshotsTable, ordersTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/reports/snapshots", async (req, res): Promise<void> => {
  const { page = "1" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limit = 30;
  const offset = (pageNum - 1) * limit;

  const [snapshots, countResult] = await Promise.all([
    db.select().from(reportingSnapshotsTable).orderBy(desc(reportingSnapshotsTable.reportDate)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(reportingSnapshotsTable),
  ]);

  res.json({
    data: snapshots.map(s => ({
      snapshotId: s.snapshotId,
      reportDate: s.reportDate,
      gmv: Number(s.gmv),
      ordersCompleted: s.ordersCompleted,
      ordersCreated: s.ordersCreated,
      rfqsCreated: s.rfqsCreated,
      rfqsFulfilled: s.rfqsFulfilled,
      buyersServed: s.buyersServed,
      suppliersUsed: s.suppliersUsed,
      createdAt: s.createdAt?.toISOString() ?? new Date().toISOString(),
    })),
    total: Number(countResult[0]?.count ?? 0),
    page: pageNum,
    limit,
  });
});

router.post("/reports/generate", async (req, res): Promise<void> => {
  const date = (req.body as { date?: string })?.date ?? new Date().toISOString().split("T")[0];
  const dateStart = new Date(date);
  dateStart.setHours(0, 0, 0, 0);
  const dateEnd = new Date(dateStart);
  dateEnd.setDate(dateEnd.getDate() + 1);

  const [gmvResult, ordersCreated, ordersCompleted] = await Promise.all([
    db.select({ sum: sql<number>`COALESCE(SUM(order_total), 0)` }).from(ordersTable).where(
      sql`created_at >= ${dateStart} AND created_at < ${dateEnd} AND top_level_state IN ('completed', 'payment_received')`
    ),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(
      sql`created_at >= ${dateStart} AND created_at < ${dateEnd}`
    ),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(
      sql`created_at >= ${dateStart} AND created_at < ${dateEnd} AND top_level_state = 'completed'`
    ),
  ]);

  await db.insert(reportingSnapshotsTable).values({
    reportDate: date,
    gmv: String(Number(gmvResult[0]?.sum ?? 0)),
    ordersCompleted: Number(ordersCompleted[0]?.count ?? 0),
    ordersCreated: Number(ordersCreated[0]?.count ?? 0),
    rfqsCreated: 0,
    rfqsFulfilled: 0,
    buyersServed: 0,
    suppliersUsed: 0,
  }).onConflictDoNothing();

  res.json({ success: true, date, gmv: Number(gmvResult[0]?.sum ?? 0) });
});

export default router;
