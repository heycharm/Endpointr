import { Router } from "express";
import type { Pool } from "pg";

import { authenticate } from "../middleware/authenticate.js";
import { createTestBatchExecutionController } from "../controllers/testBatchExecution.controller.js";

export function createTestBatchExecutionRoutes(pool: Pool) {
  const router = Router();
  const controller = createTestBatchExecutionController(pool);

  router.post("/run", authenticate, controller.runTestBatch);

  return router;
}
