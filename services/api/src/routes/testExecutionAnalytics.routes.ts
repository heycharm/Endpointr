import { Router } from "express";
import type { Pool } from "pg";

import { createTestExecutionAnalyticsController } from "../controllers/testExecutionAnalytics.controller.js";

export function createTestExecutionAnalyticsRoutes(pool: Pool) {
  const router = Router();

  const controller = createTestExecutionAnalyticsController(pool);

  router.get("/overview", controller.getOverview);
  router.get("/trends", controller.getTrends);
  router.get("/failure-distribution", controller.getFailureDistribution);

  return router;
}
