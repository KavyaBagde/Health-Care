import axios from "axios";

const buildDefaultApiUrl = () => {
  if (typeof window === "undefined") return "http://localhost:5000";
  return `${window.location.protocol}//${window.location.hostname}:5000`;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || buildDefaultApiUrl()
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("medimate-admin-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
