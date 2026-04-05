import { Router, type IRouter } from "express";
import { db, zonesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/zones", async (_req, res): Promise<void> => {
  const zones = await db.select().from(zonesTable).where(eq(zonesTable.activeFlag, true));
  res.json(zones.map(z => ({
    zoneId: z.zoneId,
    zoneName: z.zoneName,
    areaCluster: z.areaCluster,
    serviceableFlag: z.serviceableFlag,
    activeFlag: z.activeFlag,
  })));
});

export default router;
