import { Router } from "express";

import { runTestBatch } from "../controllers/testBatchExecution.controller.js";

const router = Router();

router.post("/run", runTestBatch);

export default router;
