import { Router, type IRouter } from "express";
import { db, suppliersTable, quotesTable, quoteLinesTable, zonesTable } from "@workspace/db";
import { eq, like, and, SQL, desc, sql } from "drizzle-orm";
import { CreateSupplierBody, UpdateSupplierBody, ApproveSupplierBody } from "@workspace/api-zod";

const router: IRouter = Router();

function buildSupplierResponse(s: typeof suppliersTable.$inferSelect, zoneName?: string | null) {
  return {
    supplierId: s.supplierId,
    supplierCode: s.supplierCode,
    supplierName: s.supplierName,
    supplierType: s.supplierType,
    zoneId: s.zoneId,
    zoneName: zoneName ?? null,
    primaryContactName: s.primaryContactName,
    primaryContactPhone: s.primaryContactPhone,
    whatsappNumber: s.whatsappNumber,
    onboardingStatus: s.onboardingStatus,
    contractStatus: s.contractStatus,
    reliabilityScore: s.reliabilityScore ? Number(s.reliabilityScore) : null,
    qualityScore: s.qualityScore ? Number(s.qualityScore) : null,
    responseScore: s.responseScore ? Number(s.responseScore) : null,
    routingTier: s.routingTier,
    activeFlag: s.activeFlag,
    createdAt: s.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

router.get("/suppliers", async (req, res): Promise<void> => {
  const { status, search, page = "1", limit = "25" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const conditions: SQL[] = [];
  if (status) conditions.push(eq(suppliersTable.onboardingStatus, status));
  if (search) conditions.push(like(suppliersTable.supplierName, `%${search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [suppliers, countResult] = await Promise.all([
    db.select().from(suppliersTable).where(where).orderBy(desc(suppliersTable.createdAt)).limit(limitNum).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(suppliersTable).where(where),
  ]);

  const zoneIds = [...new Set(suppliers.map(s => s.zoneId).filter(Boolean))];
  const zones = zoneIds.length > 0 ? await db.select().from(zonesTable).where(sql`zone_id IN (${sql.join(zoneIds.map(id => sql`${id}`), sql`, `)})`) : [];
  const zoneMap = new Map(zones.map(z => [z.zoneId, z.zoneName]));

  res.json({
    data: suppliers.map(s => buildSupplierResponse(s, s.zoneId ? zoneMap.get(s.zoneId) : null)),
    total: Number(countResult[0]?.count ?? 0),
    page: pageNum,
    limit: limitNum,
  });
});

router.post("/suppliers", async (req, res): Promise<void> => {
  const parsed = CreateSupplierBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [supplier] = await db.insert(suppliersTable).values({
    supplierName: parsed.data.supplierName,
    supplierType: parsed.data.supplierType ?? null,
    zoneId: parsed.data.zoneId ?? null,
    primaryContactName: parsed.data.primaryContactName ?? null,
    primaryContactPhone: parsed.data.primaryContactPhone ?? null,
    whatsappNumber: parsed.data.whatsappNumber ?? null,
    onboardingStatus: "prospect",
    contractStatus: "draft",
    activeFlag: true,
  }).returning();

  res.status(201).json(buildSupplierResponse(supplier));
});

router.get("/suppliers/:supplierId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.supplierId) ? req.params.supplierId[0] : req.params.supplierId;
  const supplierId = parseInt(raw, 10);

  const [supplier] = await db.select().from(suppliersTable).where(eq(suppliersTable.supplierId, supplierId)).limit(1);
  if (!supplier) {
    res.status(404).json({ error: "Supplier not found" });
    return;
  }

  let zoneName: string | null = null;
  if (supplier.zoneId) {
    const [zone] = await db.select().from(zonesTable).where(eq(zonesTable.zoneId, supplier.zoneId)).limit(1);
    zoneName = zone?.zoneName ?? null;
  }

  const recentQuotes = await db.select().from(quotesTable).where(eq(quotesTable.supplierId, supplierId)).orderBy(desc(quotesTable.quoteReceivedAt)).limit(10);

  res.json({
    ...buildSupplierResponse(supplier, zoneName),
    recentQuotes: recentQuotes.map(q => ({
      quoteId: q.quoteId,
      rfqId: q.rfqId,
      supplierId: q.supplierId,
      supplierName: supplier.supplierName,
      quoteReceivedAt: q.quoteReceivedAt?.toISOString() ?? new Date().toISOString(),
      normalizationStatus: q.normalizationStatus,
      evaluationStatus: q.evaluationStatus,
      lines: [],
    })),
  });
});

router.patch("/suppliers/:supplierId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.supplierId) ? req.params.supplierId[0] : req.params.supplierId;
  const supplierId = parseInt(raw, 10);

  const parsed = UpdateSupplierBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [supplier] = await db.update(suppliersTable).set({
    ...(parsed.data.supplierName && { supplierName: parsed.data.supplierName }),
    ...(parsed.data.supplierType && { supplierType: parsed.data.supplierType }),
    ...(parsed.data.zoneId && { zoneId: parsed.data.zoneId }),
    ...(parsed.data.reliabilityScore !== undefined && { reliabilityScore: String(parsed.data.reliabilityScore) }),
    ...(parsed.data.qualityScore !== undefined && { qualityScore: String(parsed.data.qualityScore) }),
    ...(parsed.data.responseScore !== undefined && { responseScore: String(parsed.data.responseScore) }),
    ...(parsed.data.routingTier && { routingTier: parsed.data.routingTier }),
    updatedAt: new Date(),
  }).where(eq(suppliersTable.supplierId, supplierId)).returning();

  if (!supplier) {
    res.status(404).json({ error: "Supplier not found" });
    return;
  }

  res.json(buildSupplierResponse(supplier));
});

router.post("/suppliers/:supplierId/approve", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.supplierId) ? req.params.supplierId[0] : req.params.supplierId;
  const supplierId = parseInt(raw, 10);

  const parsed = ApproveSupplierBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Partial<typeof suppliersTable.$inferInsert> = {
    onboardingStatus: parsed.data.status,
    ...(parsed.data.contractStatus && { contractStatus: parsed.data.contractStatus }),
    updatedAt: new Date(),
  };

  if (parsed.data.status === "activated") {
    const [existing] = await db.select().from(suppliersTable).where(eq(suppliersTable.supplierId, supplierId)).limit(1);
    if (existing && !existing.supplierCode) {
      updateData.supplierCode = `SUP-${String(supplierId).padStart(5, "0")}`;
    }
  }

  await db.update(suppliersTable).set(updateData).where(eq(suppliersTable.supplierId, supplierId));
  res.json({ success: true });
});

export default router;
