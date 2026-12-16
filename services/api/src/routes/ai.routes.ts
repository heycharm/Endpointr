import { Router } from "express";
import type { Pool } from "pg";

import { authenticate } from "../middleware/authenticate.js";
import { createAIController } from "../controllers/ai.controller.js";

export function createAIRoutes(pool: Pool) {
  const router = Router();

  const controller = createAIController(pool);

  router.post("/analyze/:runId", authenticate, controller.analyzeExecution);

  router.post(
    "/analyze/:runId/results/:resultId",
    authenticate,
    controller.analyzeTestResult,
  );

  return router;
}
