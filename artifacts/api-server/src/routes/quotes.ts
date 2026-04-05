import { Router, type IRouter } from "express";
import { db, quotesTable, quoteLinesTable, suppliersTable } from "@workspace/db";
import { eq, and, SQL, desc, sql, inArray } from "drizzle-orm";
import { SubmitQuoteBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/quotes", async (req, res): Promise<void> => {
  const { rfqId, supplierId, page = "1" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limit = 20;
  const offset = (pageNum - 1) * limit;

  const conditions: SQL[] = [];
  if (rfqId) conditions.push(eq(quotesTable.rfqId, parseInt(rfqId, 10)));
  if (supplierId) conditions.push(eq(quotesTable.supplierId, parseInt(supplierId, 10)));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [quotes, countResult] = await Promise.all([
    db.select().from(quotesTable).where(where).orderBy(desc(quotesTable.quoteReceivedAt)).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(quotesTable).where(where),
  ]);

  const sIds = [...new Set(quotes.map(q => q.supplierId))];
  const suppliers = sIds.length > 0 ? await db.select().from(suppliersTable).where(inArray(suppliersTable.supplierId, sIds)) : [];
  const supplierMap = new Map(suppliers.map(s => [s.supplierId, s.supplierName]));

  res.json({
    data: quotes.map(q => ({
      quoteId: q.quoteId,
      rfqId: q.rfqId,
      supplierId: q.supplierId,
      supplierName: supplierMap.get(q.supplierId) ?? null,
      quoteReceivedAt: q.quoteReceivedAt?.toISOString() ?? new Date().toISOString(),
      normalizationStatus: q.normalizationStatus,
      evaluationStatus: q.evaluationStatus,
      lines: [],
    })),
    total: Number(countResult[0]?.count ?? 0),
    page: pageNum,
    limit,
  });
});

router.post("/quotes", async (req, res): Promise<void> => {
  const parsed = SubmitQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [quote] = await db.insert(quotesTable).values({
    rfqId: parsed.data.rfqId,
    supplierId: parsed.data.supplierId,
    overallNotes: parsed.data.overallNotes ?? null,
    normalizationStatus: "pending",
    evaluationStatus: "pending",
  }).returning();

  if (parsed.data.lines?.length) {
    await db.insert(quoteLinesTable).values(
      parsed.data.lines.map((line: { rfqLineId: number; unitPrice: number; quotedQuantity?: number; supplierItemDescription?: string }) => ({
        quoteId: quote.quoteId,
        rfqLineId: line.rfqLineId,
        unitPrice: String(line.unitPrice),
        quotedQuantity: line.quotedQuantity ? String(line.quotedQuantity) : null,
        totalPrice: line.quotedQuantity ? String(line.unitPrice * line.quotedQuantity) : null,
        supplierItemDescription: line.supplierItemDescription ?? null,
        availabilityStatus: "available",
      }))
    );
  }

  const lines = await db.select().from(quoteLinesTable).where(eq(quoteLinesTable.quoteId, quote.quoteId));

  res.status(201).json({
    quoteId: quote.quoteId,
    rfqId: quote.rfqId,
    supplierId: quote.supplierId,
    quoteReceivedAt: quote.quoteReceivedAt?.toISOString() ?? new Date().toISOString(),
    normalizationStatus: quote.normalizationStatus,
    evaluationStatus: quote.evaluationStatus,
    lines: lines.map(l => ({
      quoteLineId: l.quoteLineId,
      rfqLineId: l.rfqLineId,
      supplierItemDescription: l.supplierItemDescription,
      quotedQuantity: l.quotedQuantity ? Number(l.quotedQuantity) : null,
      unitPrice: l.unitPrice ? Number(l.unitPrice) : null,
      totalPrice: l.totalPrice ? Number(l.totalPrice) : null,
      availabilityStatus: l.availabilityStatus,
    })),
  });
});

router.get("/quotes/:quoteId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.quoteId) ? req.params.quoteId[0] : req.params.quoteId;
  const quoteId = parseInt(raw, 10);

  const [quote] = await db.select().from(quotesTable).where(eq(quotesTable.quoteId, quoteId)).limit(1);
  if (!quote) {
    res.status(404).json({ error: "Quote not found" });
    return;
  }

  const [supplier, lines] = await Promise.all([
    db.select().from(suppliersTable).where(eq(suppliersTable.supplierId, quote.supplierId)).limit(1),
    db.select().from(quoteLinesTable).where(eq(quoteLinesTable.quoteId, quoteId)),
  ]);

  res.json({
    quoteId: quote.quoteId,
    rfqId: quote.rfqId,
    supplierId: quote.supplierId,
    supplierName: supplier[0]?.supplierName ?? null,
    quoteReceivedAt: quote.quoteReceivedAt?.toISOString() ?? new Date().toISOString(),
    normalizationStatus: quote.normalizationStatus,
    evaluationStatus: quote.evaluationStatus,
    lines: lines.map(l => ({
      quoteLineId: l.quoteLineId,
      rfqLineId: l.rfqLineId,
      supplierItemDescription: l.supplierItemDescription,
      quotedQuantity: l.quotedQuantity ? Number(l.quotedQuantity) : null,
      unitPrice: l.unitPrice ? Number(l.unitPrice) : null,
      totalPrice: l.totalPrice ? Number(l.totalPrice) : null,
      availabilityStatus: l.availabilityStatus,
    })),
  });
});

export default router;
