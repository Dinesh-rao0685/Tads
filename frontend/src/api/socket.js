import { io } from "socket.io-client";
import API from "./axios";

export const SOCKET_URL =
  (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "") ||
  API.defaults.baseURL ||
  "https://transitads.onrender.com";

export const createAuthSocket = (token) =>
  io(SOCKET_URL, {
    auth: { token },
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    transports: ["websocket", "polling"],
  });
