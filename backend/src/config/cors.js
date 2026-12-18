const DEFAULT_RENDER_FRONTEND_URL = "https://transitads-frontend.onrender.com";

const normalizeOrigin = (value) =>
  typeof value === "string" ? value.trim().replace(/\/+$/, "") : "";

const envOrigins = [
  process.env.FRONTEND_URL,
  ...(process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(",") : []),
]
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = new Set([
  DEFAULT_RENDER_FRONTEND_URL,
  ...envOrigins,
]);

export function isOriginAllowed(origin) {
  if (!origin) return true;
  const cleanOrigin = normalizeOrigin(origin);
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(cleanOrigin)) {
    return true;
  }
  return allowedOrigins.has(cleanOrigin);
}

export const corsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};
