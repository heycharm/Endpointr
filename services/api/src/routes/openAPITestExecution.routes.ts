import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { executeOpenAPITests } from "../controllers/openAPITestExecution.controller.js";

const router = Router();

router.post("/run", authenticate, executeOpenAPITests);

export default router;
