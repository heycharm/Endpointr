import { Router } from "express";

import { authenticate } from "../middleware/authenticate.js";
import { runTestExecution } from "../controllers/testExecution.controller.js";

const router = Router();

router.post("/run", authenticate, runTestExecution);

export default router;
