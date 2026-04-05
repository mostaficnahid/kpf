import { Router, type IRouter } from "express";
import { db, buyersTable, ordersTable, rfqsTable, zonesTable } from "@workspace/db";
import { eq, like, or, and, SQL, desc, sql } from "drizzle-orm";
import { CreateBuyerBody, UpdateBuyerBody, ApproveBuyerBody } from "@workspace/api-zod";

const router: IRouter = Router();

function buildBuyerResponse(buyer: typeof buyersTable.$inferSelect, zoneName?: string | null) {
  return {
    buyerId: buyer.buyerId,
    buyerCode: buyer.buyerCode,
    businessName: buyer.businessName,
    segmentType: buyer.segmentType,
    zoneId: buyer.zoneId,
    zoneName: zoneName ?? null,
    outletName: buyer.outletName,
    outletAddress: buyer.outletAddress,
    primaryContactName: buyer.primaryContactName,
    primaryContactPhone: buyer.primaryContactPhone,
    whatsappNumber: buyer.whatsappNumber,
    onboardingStatus: buyer.onboardingStatus,
    activeFlag: buyer.activeFlag,
    createdAt: buyer.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

router.get("/buyers", async (req, res): Promise<void> => {
  const { status, segment, search, page = "1", limit = "25" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const conditions: SQL[] = [];
  if (status) conditions.push(eq(buyersTable.onboardingStatus, status));
  if (segment) conditions.push(eq(buyersTable.segmentType, segment));
  if (search) conditions.push(or(like(buyersTable.businessName, `%${search}%`), like(buyersTable.primaryContactPhone ?? "", `%${search}%`))!);

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [buyers, countResult] = await Promise.all([
    db.select().from(buyersTable).where(where).orderBy(desc(buyersTable.createdAt)).limit(limitNum).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(buyersTable).where(where),
  ]);

  const zoneIds = [...new Set(buyers.map(b => b.zoneId).filter(Boolean))];
  const zones = zoneIds.length > 0 ? await db.select().from(zonesTable).where(sql`zone_id IN (${sql.join(zoneIds.map(id => sql`${id}`), sql`, `)})`) : [];
  const zoneMap = new Map(zones.map(z => [z.zoneId, z.zoneName]));

  res.json({
    data: buyers.map(b => buildBuyerResponse(b, b.zoneId ? zoneMap.get(b.zoneId) : null)),
    total: Number(countResult[0]?.count ?? 0),
    page: pageNum,
    limit: limitNum,
  });
});

router.post("/buyers", async (req, res): Promise<void> => {
  const parsed = CreateBuyerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [buyer] = await db.insert(buyersTable).values({
    businessName: parsed.data.businessName,
    segmentType: parsed.data.segmentType,
    zoneId: parsed.data.zoneId ?? null,
    outletName: parsed.data.outletName ?? null,
    outletAddress: parsed.data.outletAddress ?? null,
    primaryContactName: parsed.data.primaryContactName ?? null,
    primaryContactPhone: parsed.data.primaryContactPhone ?? null,
    whatsappNumber: parsed.data.whatsappNumber ?? null,
    onboardingStatus: "prospect",
    activeFlag: true,
  }).returning();

  res.status(201).json(buildBuyerResponse(buyer));
});

router.get("/buyers/:buyerId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.buyerId) ? req.params.buyerId[0] : req.params.buyerId;
  const buyerId = parseInt(raw, 10);

  const [buyer] = await db.select().from(buyersTable).where(eq(buyersTable.buyerId, buyerId)).limit(1);
  if (!buyer) {
    res.status(404).json({ error: "Buyer not found" });
    return;
  }

  let zoneName: string | null = null;
  if (buyer.zoneId) {
    const [zone] = await db.select().from(zonesTable).where(eq(zonesTable.zoneId, buyer.zoneId)).limit(1);
    zoneName = zone?.zoneName ?? null;
  }

  const [recentOrders, recentRfqs] = await Promise.all([
    db.select().from(ordersTable).where(eq(ordersTable.buyerId, buyerId)).orderBy(desc(ordersTable.createdAt)).limit(10),
    db.select().from(rfqsTable).where(eq(rfqsTable.buyerId, buyerId)).orderBy(desc(rfqsTable.createdAt)).limit(5),
  ]);

  res.json({
    ...buildBuyerResponse(buyer, zoneName),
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
    recentRfqs: recentRfqs.map(r => ({
      rfqId: r.rfqId,
      buyerId: r.buyerId,
      rfqClass: r.rfqClass,
      routingStatus: r.routingStatus,
      awardStatus: r.awardStatus,
      quoteDeadlineAt: r.quoteDeadlineAt?.toISOString() ?? new Date().toISOString(),
      createdAt: r.createdAt?.toISOString() ?? new Date().toISOString(),
    })),
  });
});

router.patch("/buyers/:buyerId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.buyerId) ? req.params.buyerId[0] : req.params.buyerId;
  const buyerId = parseInt(raw, 10);

  const parsed = UpdateBuyerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [buyer] = await db.update(buyersTable).set({
    ...(parsed.data.outletName !== undefined && { outletName: parsed.data.outletName }),
    ...(parsed.data.outletAddress !== undefined && { outletAddress: parsed.data.outletAddress }),
    ...(parsed.data.zoneId !== undefined && { zoneId: parsed.data.zoneId }),
    ...(parsed.data.serviceNotes !== undefined && { serviceNotes: parsed.data.serviceNotes }),
    updatedAt: new Date(),
  }).where(eq(buyersTable.buyerId, buyerId)).returning();

  if (!buyer) {
    res.status(404).json({ error: "Buyer not found" });
    return;
  }

  res.json(buildBuyerResponse(buyer));
});

router.post("/buyers/:buyerId/approve", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.buyerId) ? req.params.buyerId[0] : req.params.buyerId;
  const buyerId = parseInt(raw, 10);

  const parsed = ApproveBuyerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Partial<typeof buyersTable.$inferInsert> = { onboardingStatus: parsed.data.status, updatedAt: new Date() };
  if (parsed.data.status === "activated") {
    const [existing] = await db.select().from(buyersTable).where(eq(buyersTable.buyerId, buyerId)).limit(1);
    if (existing && !existing.buyerCode) {
      updateData.buyerCode = `BYR-${String(buyerId).padStart(5, "0")}`;
    }
  }

  await db.update(buyersTable).set(updateData).where(eq(buyersTable.buyerId, buyerId));
  res.json({ success: true });
});

export default router;
