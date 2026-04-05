import { Router, type IRouter } from "express";
import { db, ordersTable, orderLinesTable, stateTransitionsTable, buyersTable, suppliersTable } from "@workspace/db";
import { eq, and, SQL, desc, sql, inArray, isNull } from "drizzle-orm";
import { TransitionOrderBody } from "@workspace/api-zod";

const router: IRouter = Router();

const ORDER_TRANSITIONS: Record<string, string[]> = {
  "request_received": ["rfq_created", "cancelled"],
  "rfq_created": ["rfq_sent_to_suppliers", "cancelled"],
  "rfq_sent_to_suppliers": ["quotes_received", "expired", "cancelled"],
  "quotes_received": ["quotes_evaluated", "cancelled"],
  "quotes_evaluated": ["buyer_quote_sent", "cancelled"],
  "buyer_quote_sent": ["buyer_quote_approved", "buyer_quote_declined", "expired"],
  "buyer_quote_approved": ["payment_pending"],
  "buyer_quote_declined": ["rfq_created", "cancelled"],
  "payment_pending": ["payment_received", "payment_failed", "cancelled"],
  "payment_received": ["fulfillment_in_progress"],
  "payment_failed": ["payment_pending", "cancelled"],
  "fulfillment_in_progress": ["dispatched", "cancelled"],
  "dispatched": ["delivered", "exception_open"],
  "delivered": ["pod_recorded"],
  "pod_recorded": ["completed", "disputed"],
  "exception_open": ["dispatched", "cancelled", "disputed"],
  "disputed": ["completed", "cancelled"],
  "completed": [],
  "cancelled": [],
  "expired": [],
};

router.get("/orders", async (req, res): Promise<void> => {
  const { state, queue, urgency, buyerId, supplierId, search, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const conditions: SQL[] = [];
  if (state) conditions.push(eq(ordersTable.topLevelState, state));
  if (queue) conditions.push(eq(ordersTable.currentQueue, queue));
  if (urgency) conditions.push(eq(ordersTable.urgencyClass, urgency));
  if (buyerId) conditions.push(eq(ordersTable.buyerId, parseInt(buyerId, 10)));
  if (supplierId) conditions.push(eq(ordersTable.selectedSupplierId, parseInt(supplierId, 10)));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [orders, countResult] = await Promise.all([
    db.select().from(ordersTable).where(where).orderBy(desc(ordersTable.createdAt)).limit(limitNum).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(where),
  ]);

  const buyerIds = [...new Set(orders.map(o => o.buyerId))];
  const sIds = [...new Set(orders.map(o => o.selectedSupplierId).filter(Boolean))] as number[];
  const [buyers, suppliers] = await Promise.all([
    buyerIds.length > 0 ? db.select().from(buyersTable).where(inArray(buyersTable.buyerId, buyerIds)) : Promise.resolve([]),
    sIds.length > 0 ? db.select().from(suppliersTable).where(inArray(suppliersTable.supplierId, sIds)) : Promise.resolve([]),
  ]);
  const buyerMap = new Map(buyers.map(b => [b.buyerId, b.businessName]));
  const supplierMap = new Map(suppliers.map(s => [s.supplierId, s.supplierName]));

  res.json({
    data: orders.map(o => ({
      orderId: o.orderId,
      orderRef: o.orderRef,
      buyerId: o.buyerId,
      buyerName: buyerMap.get(o.buyerId) ?? null,
      supplierId: o.selectedSupplierId,
      supplierName: o.selectedSupplierId ? supplierMap.get(o.selectedSupplierId) ?? null : null,
      topLevelState: o.topLevelState,
      currentQueue: o.currentQueue,
      urgencyClass: o.urgencyClass,
      orderTotal: o.orderTotal ? Number(o.orderTotal) : null,
      paymentOverlayStatus: o.paymentOverlayStatus,
      requestedDeliveryDate: o.requestedDeliveryDate,
      createdAt: o.createdAt?.toISOString() ?? new Date().toISOString(),
      closedAt: o.closedAt?.toISOString() ?? null,
    })),
    total: Number(countResult[0]?.count ?? 0),
    page: pageNum,
    limit: limitNum,
  });
});

router.get("/orders/:orderId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId;
  const orderId = parseInt(raw, 10);

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.orderId, orderId)).limit(1);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const [buyer, supplier, lines, stateHistory] = await Promise.all([
    db.select().from(buyersTable).where(eq(buyersTable.buyerId, order.buyerId)).limit(1),
    order.selectedSupplierId ? db.select().from(suppliersTable).where(eq(suppliersTable.supplierId, order.selectedSupplierId)).limit(1) : Promise.resolve([]),
    db.select().from(orderLinesTable).where(eq(orderLinesTable.orderId, orderId)),
    db.select().from(stateTransitionsTable).where(eq(stateTransitionsTable.orderId, orderId)).orderBy(stateTransitionsTable.createdAt),
  ]);

  res.json({
    orderId: order.orderId,
    orderRef: order.orderRef,
    buyerId: order.buyerId,
    buyerName: (buyer as Array<{ businessName: string }>)[0]?.businessName ?? null,
    supplierId: order.selectedSupplierId,
    supplierName: (supplier as Array<{ supplierName: string }>)[0]?.supplierName ?? null,
    topLevelState: order.topLevelState,
    currentQueue: order.currentQueue,
    urgencyClass: order.urgencyClass,
    orderTotal: order.orderTotal ? Number(order.orderTotal) : null,
    paymentOverlayStatus: order.paymentOverlayStatus,
    requestedDeliveryDate: order.requestedDeliveryDate,
    createdAt: order.createdAt?.toISOString() ?? new Date().toISOString(),
    closedAt: order.closedAt?.toISOString() ?? null,
    lines: lines.map(l => ({
      orderLineId: l.orderLineId,
      itemDescription: l.itemDescription,
      quantity: l.quantity ? Number(l.quantity) : null,
      unit: l.unit,
      unitPrice: l.unitPrice ? Number(l.unitPrice) : null,
      lineTotal: l.lineTotal ? Number(l.lineTotal) : null,
    })),
    stateHistory: stateHistory.map(s => ({
      transitionId: s.transitionId,
      fromState: s.fromState,
      toState: s.toState,
      triggeredBy: s.triggeredBy,
      actorName: null,
      notes: s.notes,
      createdAt: s.createdAt?.toISOString() ?? new Date().toISOString(),
    })),
    allowedTransitions: ORDER_TRANSITIONS[order.topLevelState] ?? [],
  });
});

router.post("/orders/:orderId/transition", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId;
  const orderId = parseInt(raw, 10);

  const parsed = TransitionOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.orderId, orderId)).limit(1);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  const allowed = ORDER_TRANSITIONS[order.topLevelState] ?? [];
  if (!allowed.includes(parsed.data.newState)) {
    res.status(400).json({ error: `Cannot transition from ${order.topLevelState} to ${parsed.data.newState}` });
    return;
  }

  await db.insert(stateTransitionsTable).values({
    orderId,
    fromState: order.topLevelState,
    toState: parsed.data.newState,
    triggeredBy: "operator_manual",
    notes: parsed.data.reason ?? null,
  });

  const closedStates = ["completed", "cancelled", "expired"];
  await db.update(ordersTable).set({
    topLevelState: parsed.data.newState,
    ...(closedStates.includes(parsed.data.newState) ? { closedAt: new Date() } : {}),
    updatedAt: new Date(),
  }).where(eq(ordersTable.orderId, orderId));

  const [updated] = await db.select().from(ordersTable).where(eq(ordersTable.orderId, orderId)).limit(1);

  res.json({
    orderId: updated.orderId,
    orderRef: updated.orderRef,
    buyerId: updated.buyerId,
    topLevelState: updated.topLevelState,
    currentQueue: updated.currentQueue,
    urgencyClass: updated.urgencyClass,
    orderTotal: updated.orderTotal ? Number(updated.orderTotal) : null,
    paymentOverlayStatus: updated.paymentOverlayStatus,
    requestedDeliveryDate: updated.requestedDeliveryDate,
    createdAt: updated.createdAt?.toISOString() ?? new Date().toISOString(),
    closedAt: updated.closedAt?.toISOString() ?? null,
  });
});

export default router;
