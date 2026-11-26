import { Router } from "express";
import type { Pool } from "pg";

import { authenticate } from "../middleware/authenticate.js";
import { createTestExecutionController } from "../controllers/testExecution.controller.js";

export function createTestExecutionRoutes(pool: Pool) {
  const router = Router();

  const controller = createTestExecutionController(pool);

  router.post("/run", authenticate, controller.runTestExecution);

  return router;
}

