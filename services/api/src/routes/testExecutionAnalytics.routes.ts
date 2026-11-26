import { Router } from "express";
import type { Pool } from "pg";

import { authenticate } from "../middleware/authenticate.js";
import { createTestExecutionAnalyticsController } from "../controllers/testExecutionAnalytics.controller.js";

export function createTestExecutionAnalyticsRoutes(pool: Pool) {
  const router = Router();

  const controller = createTestExecutionAnalyticsController(pool);

  router.get("/overview", authenticate, controller.getOverview);
  router.get("/trends", authenticate, controller.getTrends);
  router.get(
    "/failure-distribution",
    authenticate,
    controller.getFailureDistribution,
  );

  return router;
}
