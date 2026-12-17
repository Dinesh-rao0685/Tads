import axios from "axios";
import { getStoredToken } from "../utils/authStorage";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://transitads.onrender.com",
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
