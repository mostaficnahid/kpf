import { Router, type IRouter } from "express";
import { db, ordersTable, rfqsTable, buyersTable, suppliersTable, requestsTable, quotesTable, reportingSnapshotsTable } from "@workspace/db";
import { eq, isNull, desc, sql, and, between } from "drizzle-orm";

const router: IRouter = Router();

function getAuthUserId(req: any): { userId: number; role: string } | null {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return null;
  try {
    const token = authHeader.slice(7);
    return JSON.parse(Buffer.from(token, "base64").toString("utf8"));
  } catch {
    return null;
  }
}

router.get("/dashboard/admin", async (req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    requestsToday,
    rfqsOpen,
    ordersActive,
    ordersToday,
    ordersUrgent,
    buyersActive,
    buyersPending,
    gmvToday,
    gmv30Days,
    recentOrders,
    queueResult,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(requestsTable).where(
      sql`created_at >= ${today} AND created_at < ${tomorrow}`
    ),
    db.select({ count: sql<number>`count(*)` }).from(rfqsTable).where(
      sql`routing_status IN ('quotes_open', 'not_started', 'routing')`
    ),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(isNull(ordersTable.closedAt)),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(
      sql`created_at >= ${today} AND created_at < ${tomorrow}`
    ),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(
      and(isNull(ordersTable.closedAt), eq(ordersTable.urgencyClass, "urgent"))
    ),
    db.select({ count: sql<number>`count(*)` }).from(buyersTable).where(eq(buyersTable.onboardingStatus, "activated")),
    db.select({ count: sql<number>`count(*)` }).from(buyersTable).where(
      sql`onboarding_status IN ('prospect', 'screened')`
    ),
    db.select({ sum: sql<number>`COALESCE(SUM(order_total), 0)` }).from(ordersTable).where(
      sql`created_at >= ${today} AND created_at < ${tomorrow} AND top_level_state IN ('completed', 'payment_received', 'dispatched', 'delivered')`
    ),
    db.select({ sum: sql<number>`COALESCE(SUM(order_total), 0)` }).from(ordersTable).where(
      sql`created_at >= ${thirtyDaysAgo} AND top_level_state IN ('completed', 'payment_received', 'dispatched', 'delivered')`
    ),
    db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(10),
    db.select({ queue: ordersTable.currentQueue, count: sql<number>`count(*)` })
      .from(ordersTable).where(isNull(ordersTable.closedAt))
      .groupBy(ordersTable.currentQueue),
  ]);

  const buyerIds = [...new Set(recentOrders.map(o => o.buyerId))];
  const buyers = buyerIds.length > 0 ? await db.select().from(buyersTable).where(sql`buyer_id IN (${sql.join(buyerIds.map(id => sql`${id}`), sql`, `)})`) : [];
  const buyerMap = new Map(buyers.map(b => [b.buyerId, b.businessName]));

  const queueBreakdown: Record<string, number> = {};
  queueResult.forEach(r => { queueBreakdown[r.queue] = Number(r.count); });

  res.json({
    requestsToday: Number(requestsToday[0]?.count ?? 0),
    rfqsOpen: Number(rfqsOpen[0]?.count ?? 0),
    ordersActive: Number(ordersActive[0]?.count ?? 0),
    ordersToday: Number(ordersToday[0]?.count ?? 0),
    ordersUrgent: Number(ordersUrgent[0]?.count ?? 0),
    disputesOpen: 0,
    pendingPayment: 0,
    buyersActive: Number(buyersActive[0]?.count ?? 0),
    buyersPending: Number(buyersPending[0]?.count ?? 0),
    gmvToday: Number(gmvToday[0]?.sum ?? 0),
    gmv30Days: Number(gmv30Days[0]?.sum ?? 0),
    recentOrders: recentOrders.map(o => ({
      orderId: o.orderId,
      orderRef: o.orderRef,
      buyerId: o.buyerId,
      buyerName: buyerMap.get(o.buyerId) ?? null,
      supplierId: o.selectedSupplierId,
      supplierName: null,
      topLevelState: o.topLevelState,
      currentQueue: o.currentQueue,
      urgencyClass: o.urgencyClass,
      orderTotal: o.orderTotal ? Number(o.orderTotal) : null,
      paymentOverlayStatus: o.paymentOverlayStatus,
      requestedDeliveryDate: o.requestedDeliveryDate,
      createdAt: o.createdAt?.toISOString() ?? new Date().toISOString(),
      closedAt: o.closedAt?.toISOString() ?? null,
    })),
    queueBreakdown,
  });
});

router.get("/dashboard/buyer", async (req, res): Promise<void> => {
  const auth = getAuthUserId(req);
  const buyerId = auth ? null : null; // In real use would come from auth

  const conditions = buyerId ? [eq(ordersTable.buyerId, buyerId)] : [];

  const [activeOrders, ordersCount, recentOrders] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(isNull(ordersTable.closedAt)),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable),
    db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(5),
  ]);

  res.json({
    activeOrders: Number(activeOrders[0]?.count ?? 0),
    pendingQuotes: 0,
    openRequests: 0,
    totalOrders: Number(ordersCount[0]?.count ?? 0),
    recentOrders: recentOrders.map(o => ({
      orderId: o.orderId,
      orderRef: o.orderRef,
      buyerId: o.buyerId,
      topLevelState: o.topLevelState,
      currentQueue: o.currentQueue,
      urgencyClass: o.urgencyClass,
      orderTotal: o.orderTotal ? Number(o.orderTotal) : null,
      paymentOverlayStatus: o.paymentOverlayStatus,
      requestedDeliveryDate: o.requestedDeliveryDate,
      createdAt: o.createdAt?.toISOString() ?? new Date().toISOString(),
      closedAt: o.closedAt?.toISOString() ?? null,
    })),
  });
});

router.get("/dashboard/supplier", async (req, res): Promise<void> => {
  const [openInvitations, quotesSubmitted, activeOrders, recentQuotes] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(sql`rfq_invitations`).where(sql`invitation_status = 'sent'`),
    db.select({ count: sql<number>`count(*)` }).from(quotesTable),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(isNull(ordersTable.closedAt)),
    db.select().from(quotesTable).orderBy(desc(quotesTable.quoteReceivedAt)).limit(5),
  ]);

  res.json({
    openInvitations: Number(openInvitations[0]?.count ?? 0),
    quotesSubmitted: Number(quotesSubmitted[0]?.count ?? 0),
    activeOrders: Number(activeOrders[0]?.count ?? 0),
    compositeScore: null,
    recentQuotes: recentQuotes.map(q => ({
      quoteId: q.quoteId,
      rfqId: q.rfqId,
      supplierId: q.supplierId,
      supplierName: null,
      quoteReceivedAt: q.quoteReceivedAt?.toISOString() ?? new Date().toISOString(),
      normalizationStatus: q.normalizationStatus,
      evaluationStatus: q.evaluationStatus,
      lines: [],
    })),
  });
});

router.get("/dashboard/gmv-trend", async (_req, res): Promise<void> => {
  const days = 7;
  const trend = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const [gmvResult, ordersResult] = await Promise.all([
      db.select({ sum: sql<number>`COALESCE(SUM(order_total), 0)` }).from(ordersTable).where(
        sql`created_at >= ${date} AND created_at < ${nextDate}`
      ),
      db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(
        sql`created_at >= ${date} AND created_at < ${nextDate}`
      ),
    ]);

    trend.push({
      date: date.toISOString().split("T")[0],
      gmv: Number(gmvResult[0]?.sum ?? 0),
      orders: Number(ordersResult[0]?.count ?? 0),
    });
  }
  res.json(trend);
});

export default router;
