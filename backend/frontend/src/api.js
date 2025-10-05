import axios from "axios";
const api = axios.create({
    baseURL: "/api"
});
export const fetchDebugLogs = () => api.get("/debug");
export const clearDebugLogs = () => api.post("/debug/clear");
export const pushDebugLog = (payload) => api.post("/debug/log", payload);
export default api;
