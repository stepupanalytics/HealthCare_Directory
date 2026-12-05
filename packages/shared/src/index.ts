export interface HealthResponse {
  status: "ok";
  service: string;
  timestamp: string;
}

export * from "./api-response.js";
export * from "./clinic.js";
export * from "./response-codes.js";
export * from "./validation/clinic.schema.js";
