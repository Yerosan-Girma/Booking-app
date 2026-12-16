import { Router } from "express";
import * as healthController from "../controllers/health.controller.js";

const healthRouter = Router();

healthRouter.get("/live", healthController.liveness);
healthRouter.get("/ready", healthController.readiness);

export default healthRouter;
