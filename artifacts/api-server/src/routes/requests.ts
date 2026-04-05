import { Router, type IRouter } from "express";
import { db, requestsTable, requestLinesTable, buyersTable } from "@workspace/db";
import { eq, and, SQL, desc, sql } from "drizzle-orm";
import { CreateRequestBody } from "@workspace/api-zod";

const router: IRouter = Router();

function buildRequestResponse(r: typeof requestsTable.$inferSelect, buyerName?: string, lines?: typeof requestLinesTable.$inferSelect[]) {
  return {
    requestId: r.requestId,
    buyerId: r.buyerId,
    buyerName: buyerName ?? null,
    sourceChannel: r.sourceChannel,
    rawRequestText: r.rawRequestText,
    urgencyClass: r.urgencyClass,
    currentTopLevelState: r.currentTopLevelState,
    requestedDeliveryDate: r.requestedDeliveryDate,
    createdAt: r.createdAt?.toISOString() ?? new Date().toISOString(),
    lines: (lines ?? []).map(l => ({
      requestLineId: l.requestLineId,
      itemDescription: l.itemDescription,
      quantity: l.quantityRequested ? Number(l.quantityRequested) : null,
      unit: l.unit,
      urgencyClass: l.urgencyClass,
    })),
  };
}

router.get("/requests", async (req, res): Promise<void> => {
  const { status, buyerId, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const offset = (pageNum - 1) * limitNum;

  const conditions: SQL[] = [];
  if (status) conditions.push(eq(requestsTable.currentTopLevelState, status));
  if (buyerId) conditions.push(eq(requestsTable.buyerId, parseInt(buyerId, 10)));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [requests, countResult] = await Promise.all([
    db.select().from(requestsTable).where(where).orderBy(desc(requestsTable.createdAt)).limit(limitNum).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(requestsTable).where(where),
  ]);

  const buyerIds = [...new Set(requests.map(r => r.buyerId))];
  const buyers = buyerIds.length > 0 ? await db.select().from(buyersTable).where(sql`buyer_id IN (${sql.join(buyerIds.map(id => sql`${id}`), sql`, `)})`) : [];
  const buyerMap = new Map(buyers.map(b => [b.buyerId, b.businessName]));

  res.json({
    data: requests.map(r => buildRequestResponse(r, buyerMap.get(r.buyerId))),
    total: Number(countResult[0]?.count ?? 0),
    page: pageNum,
    limit: limitNum,
  });
});

router.post("/requests", async (req, res): Promise<void> => {
  const parsed = CreateRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [request] = await db.insert(requestsTable).values({
    buyerId: parsed.data.buyerId,
    rawRequestText: parsed.data.rawRequestText,
    urgencyClass: parsed.data.urgencyClass,
    requestedDeliveryDate: parsed.data.requestedDeliveryDate ?? null,
    sourceChannel: "web",
    currentTopLevelState: "intake",
    currentQueue: "ops_inbox",
  }).returning();

  if (parsed.data.lines?.length) {
    await db.insert(requestLinesTable).values(
      parsed.data.lines.map((line: { itemDescription: string; quantity?: number; unit?: string }, i: number) => ({
        requestId: request.requestId,
        lineNo: i + 1,
        itemDescription: line.itemDescription,
        quantityRequested: line.quantity ? String(line.quantity) : null,
        unit: line.unit ?? null,
        urgencyClass: parsed.data.urgencyClass,
      }))
    );
  }

  const lines = await db.select().from(requestLinesTable).where(eq(requestLinesTable.requestId, request.requestId));
  res.status(201).json(buildRequestResponse(request, undefined, lines));
});

router.get("/requests/:requestId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.requestId) ? req.params.requestId[0] : req.params.requestId;
  const requestId = parseInt(raw, 10);

  const [request] = await db.select().from(requestsTable).where(eq(requestsTable.requestId, requestId)).limit(1);
  if (!request) {
    res.status(404).json({ error: "Request not found" });
    return;
  }

  const [buyer, lines] = await Promise.all([
    db.select().from(buyersTable).where(eq(buyersTable.buyerId, request.buyerId)).limit(1),
    db.select().from(requestLinesTable).where(eq(requestLinesTable.requestId, requestId)),
  ]);

  res.json(buildRequestResponse(request, buyer[0]?.businessName, lines));
});

export default router;
