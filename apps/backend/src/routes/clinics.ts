import { Router } from "express";
import * as clinicController from "../controllers/clinic.controller.js";

export const clinicsRouter = Router();

clinicsRouter.get("/:slug", clinicController.getClinicBySlug);
