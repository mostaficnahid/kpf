import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import zonesRouter from "./zones";
import buyersRouter from "./buyers";
import suppliersRouter from "./suppliers";
import requestsRouter from "./requests";
import rfqsRouter from "./rfqs";
import quotesRouter from "./quotes";
import ordersRouter from "./orders";
import skuRouter from "./sku";
import dashboardRouter from "./dashboard";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(zonesRouter);
router.use(buyersRouter);
router.use(suppliersRouter);
router.use(requestsRouter);
router.use(rfqsRouter);
router.use(quotesRouter);
router.use(ordersRouter);
router.use(skuRouter);
router.use(dashboardRouter);
router.use(reportsRouter);

export default router;
