import { Router } from "express";

import { executeOpenAPITests } from "../controllers/openAPITestExecution.controller.js";

const router = Router();

router.post("/run", executeOpenAPITests);

export default router;
