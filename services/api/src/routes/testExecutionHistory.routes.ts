import { Router } from "express";
import type { Pool } from "pg";

import { createTestExecutionHistoryController } from "../controllers/testExecutionHistory.controller.js";

export function createTestExecutionHistoryRoutes(pool: Pool) {
  const router = Router();

  const controller = createTestExecutionHistoryController(pool);

  router.get("/", controller.getHistory);
  router.get("/:runId", controller.getHistoryById);
  router.delete("/:runId", controller.deleteHistory);

  return router;
}
