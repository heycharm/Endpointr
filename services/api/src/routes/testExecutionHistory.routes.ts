import { Router } from "express";
import type { Pool } from "pg";

import { authenticate } from "../middleware/authenticate.js";
import { createTestExecutionHistoryController } from "../controllers/testExecutionHistory.controller.js";

export function createTestExecutionHistoryRoutes(pool: Pool) {
  const router = Router();

  const controller = createTestExecutionHistoryController(pool);

  router.get("/", authenticate, controller.getHistory);
  router.get("/:runId", authenticate, controller.getHistoryById);
  router.delete("/:runId", authenticate, controller.deleteHistory);

  return router;
}
