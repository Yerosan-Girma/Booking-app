import path from "node:path";
import express from "express";
import helmet from "helmet";
import { API_ROOT, env } from "./config/env.js";
import { requestContextAndCors } from "./middlewares/cors.middleware.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { apiLimiter } from "./middlewares/rateLimit.middleware.js";
import apiRouter from "./routes/index.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", env.trustProxy ? 1 : false);
  app.use(helmet());
  app.use(requestContextAndCors);
  app.use(express.json({ limit: "12mb", strict: true }));

  app.use(
    "/uploads",
    express.static(path.join(API_ROOT, "public", "uploads"), {
      fallthrough: false,
      maxAge: env.isProduction ? "1d" : 0,
      immutable: env.isProduction,
    }),
  );

  app.use("/api/v1", apiLimiter, apiRouter);
  app.use("/api/v1", notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
