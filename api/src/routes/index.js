import { Router } from "express";
import adminRouter from "./admin.routes.js";
import authRouter from "./auth.routes.js";
import catalogRouter from "./catalog.routes.js";
import healthRouter from "./health.routes.js";

const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/", catalogRouter);

export default apiRouter;
