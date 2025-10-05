import axios from "axios";

const api = axios.create({
  baseURL: "/api"
});

export interface DebugLogEntry {
  timestamp?: string;
  source?: string;
  action?: string;
  detail?: Record<string, unknown>;
}

export const fetchDebugLogs = () => api.get<DebugLogEntry[]>("/debug");
export const clearDebugLogs = () => api.post("/debug/clear");
export const pushDebugLog = (payload: { source: string; action: string; detail?: Record<string, unknown> }) =>
  api.post("/debug/log", payload);

export default api;
