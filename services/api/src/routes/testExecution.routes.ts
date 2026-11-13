import { Router } from "express";

import { runTestExecution } from "../controllers/testExecution.controller.js";

const router = Router();

router.post("/run", runTestExecution);

export default router;
