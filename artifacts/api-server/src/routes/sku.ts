import { Router, type IRouter } from "express";
import { db, skuItemDefinitionsTable } from "@workspace/db";
import { eq, like, and, SQL, sql, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/sku-items", async (req, res): Promise<void> => {
  const { category, search, page = "1" } = req.query as Record<string, string>;
  const pageNum = parseInt(page, 10);
  const limit = 20;
  const offset = (pageNum - 1) * limit;

  const conditions: SQL[] = [eq(skuItemDefinitionsTable.activeFlag, true)];
  if (category) conditions.push(eq(skuItemDefinitionsTable.category, category));
  if (search) conditions.push(like(skuItemDefinitionsTable.canonicalItemName, `%${search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [items, countResult] = await Promise.all([
    db.select().from(skuItemDefinitionsTable).where(where).orderBy(skuItemDefinitionsTable.canonicalItemName).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(skuItemDefinitionsTable).where(where),
  ]);

  res.json({
    data: items.map(i => ({
      itemId: i.itemId,
      canonicalItemName: i.canonicalItemName,
      category: i.category,
      defaultUnit: i.defaultUnit,
      defaultPackSize: i.defaultPackSize,
      perishabilityFlag: i.perishabilityFlag,
      activeFlag: i.activeFlag,
    })),
    total: Number(countResult[0]?.count ?? 0),
    page: pageNum,
    limit,
  });
});

export default router;
