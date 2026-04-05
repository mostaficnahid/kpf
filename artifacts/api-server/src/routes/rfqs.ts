import { Router, type IRouter } from "express";
import { db, rfqsTable, rfqLinesTable, rfqInvitationsTable, quotesTable, quoteLinesTable, buyersTable, suppliersTable } from "@workspace/db";
import { eq, and, like, SQL, desc, sql, inArray } from "drizzle-orm";
import { InviteSupplierBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/rfqs", async (req, res): Promise<void> => {
  const { status, rfqClass, buyer, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const conditions: SQL[] = [];
  if (status) conditions.push(eq(rfqsTable.routingStatus, status));
  if (rfqClass) conditions.push(eq(rfqsTable.rfqClass, rfqClass));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [rfqs, countResult] = await Promise.all([
    db.select().from(rfqsTable).where(where).orderBy(desc(rfqsTable.createdAt)).limit(limitNum).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(rfqsTable).where(where),
  ]);

  const buyerIds = [...new Set(rfqs.map(r => r.buyerId))];
  const buyers = buyerIds.length > 0 ? await db.select().from(buyersTable).where(inArray(buyersTable.buyerId, buyerIds)) : [];
  const buyerMap = new Map(buyers.map(b => [b.buyerId, b.businessName]));

  res.json({
    data: rfqs.map(r => ({
      rfqId: r.rfqId,
      buyerId: r.buyerId,
      buyerName: buyerMap.get(r.buyerId) ?? null,
      rfqClass: r.rfqClass,
      routingStatus: r.routingStatus,
      awardStatus: r.awardStatus,
      quoteDeadlineAt: r.quoteDeadlineAt?.toISOString() ?? new Date().toISOString(),
      requestedDeliveryDate: r.requestedDeliveryDate,
      createdAt: r.createdAt?.toISOString() ?? new Date().toISOString(),
    })),
    total: Number(countResult[0]?.count ?? 0),
    page: pageNum,
    limit: limitNum,
  });
});

router.get("/rfqs/:rfqId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.rfqId) ? req.params.rfqId[0] : req.params.rfqId;
  const rfqId = parseInt(raw, 10);

  const [rfq] = await db.select().from(rfqsTable).where(eq(rfqsTable.rfqId, rfqId)).limit(1);
  if (!rfq) {
    res.status(404).json({ error: "RFQ not found" });
    return;
  }

  const [buyer, lines, invitations, quotes] = await Promise.all([
    db.select().from(buyersTable).where(eq(buyersTable.buyerId, rfq.buyerId)).limit(1),
    db.select().from(rfqLinesTable).where(eq(rfqLinesTable.rfqId, rfqId)),
    db.select().from(rfqInvitationsTable).where(eq(rfqInvitationsTable.rfqId, rfqId)),
    db.select().from(quotesTable).where(eq(quotesTable.rfqId, rfqId)),
  ]);

  const supplierIds = [...new Set([...invitations.map(i => i.supplierId), ...quotes.map(q => q.supplierId)])];
  const suppliers = supplierIds.length > 0 ? await db.select().from(suppliersTable).where(inArray(suppliersTable.supplierId, supplierIds)) : [];
  const supplierMap = new Map(suppliers.map(s => [s.supplierId, s.supplierName]));

  const quotesWithLines = await Promise.all(
    quotes.map(async q => {
      const qLines = await db.select().from(quoteLinesTable).where(eq(quoteLinesTable.quoteId, q.quoteId));
      return {
        quoteId: q.quoteId,
        rfqId: q.rfqId,
        supplierId: q.supplierId,
        supplierName: supplierMap.get(q.supplierId) ?? null,
        quoteReceivedAt: q.quoteReceivedAt?.toISOString() ?? new Date().toISOString(),
        normalizationStatus: q.normalizationStatus,
        evaluationStatus: q.evaluationStatus,
        lines: qLines.map(l => ({
          quoteLineId: l.quoteLineId,
          rfqLineId: l.rfqLineId,
          supplierItemDescription: l.supplierItemDescription,
          quotedQuantity: l.quotedQuantity ? Number(l.quotedQuantity) : null,
          unitPrice: l.unitPrice ? Number(l.unitPrice) : null,
          totalPrice: l.totalPrice ? Number(l.totalPrice) : null,
          availabilityStatus: l.availabilityStatus,
        })),
      };
    })
  );

  res.json({
    rfqId: rfq.rfqId,
    buyerId: rfq.buyerId,
    buyerName: buyer[0]?.businessName ?? null,
    rfqClass: rfq.rfqClass,
    routingStatus: rfq.routingStatus,
    awardStatus: rfq.awardStatus,
    quoteDeadlineAt: rfq.quoteDeadlineAt?.toISOString() ?? new Date().toISOString(),
    requestedDeliveryDate: rfq.requestedDeliveryDate,
    createdAt: rfq.createdAt?.toISOString() ?? new Date().toISOString(),
    lines: lines.map(l => ({
      rfqLineId: l.rfqLineId,
      lineNo: l.lineNo,
      itemDescription: l.itemDescription,
      category: l.category,
      unit: l.unit,
      quantityRequested: l.quantityRequested ? Number(l.quantityRequested) : null,
    })),
    quotes: quotesWithLines,
    invitations: invitations.map(i => ({
      invitationId: i.invitationId,
      supplierId: i.supplierId,
      supplierName: supplierMap.get(i.supplierId) ?? null,
      invitationStatus: i.invitationStatus,
      responseDeadlineAt: i.responseDeadlineAt?.toISOString() ?? null,
    })),
  });
});

router.post("/rfqs/:rfqId/invite", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.rfqId) ? req.params.rfqId[0] : req.params.rfqId;
  const rfqId = parseInt(raw, 10);

  const parsed = InviteSupplierBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const deadline = new Date(Date.now() + 24 * 60 * 60 * 1000);

  for (const supplierId of parsed.data.supplierIds) {
    await db.insert(rfqInvitationsTable).values({
      rfqId,
      supplierId,
      invitationStatus: "sent",
      responseDeadlineAt: deadline,
    }).onConflictDoNothing();
  }

  await db.update(rfqsTable).set({ routingStatus: "quotes_open" }).where(eq(rfqsTable.rfqId, rfqId));

  res.json({ success: true });
});

export default router;
