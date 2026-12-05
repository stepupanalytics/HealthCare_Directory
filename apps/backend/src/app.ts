import cors from "cors";
import express from "express";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.js";
import { clinicsRouter } from "./routes/clinics.js";
import { healthRouter } from "./routes/health.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN ?? "http://localhost:3000" }));
  app.use(express.json());

  app.use("/api/health", healthRouter);
  app.use("/api/clinics", clinicsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
