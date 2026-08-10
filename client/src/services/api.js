import axios from "axios";

// API base URL can be changed through VITE_API_BASE_URL in client/.env.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token automatically when it exists in localStorage.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (typeof window !== "undefined" && config.data instanceof window.FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

export default api;
