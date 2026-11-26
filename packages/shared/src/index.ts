export interface HealthResponse {
  status: "ok";
  service: string;
  timestamp: string;
}

export interface ApiError {
  error: string;
}
