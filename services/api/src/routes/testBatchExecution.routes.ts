import { Router } from "express";

import { authenticate } from "../middleware/authenticate.js";
import { runTestBatch } from "../controllers/testBatchExecution.controller.js";

const router = Router();

router.post("/run", authenticate, runTestBatch);

export default router;
