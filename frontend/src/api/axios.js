import axios from "axios";
import { getStoredToken } from "../utils/authStorage";

const rawApiUrl = (import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

const API = axios.create({
  baseURL: rawApiUrl || "https://transitads.onrender.com",
  withCredentials: true,
});

API.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
