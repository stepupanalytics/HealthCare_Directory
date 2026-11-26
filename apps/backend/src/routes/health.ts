import { Router } from "express";
import type { HealthResponse } from "@healthcare/shared";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const body: HealthResponse = {
    status: "ok",
    service: "backend",
    timestamp: new Date().toISOString(),
  };
  res.json(body);
});
