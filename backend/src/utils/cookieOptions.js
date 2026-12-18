export function getAuthCookieOptions(req, includeMaxAge = true) {
  const forwardedProto = String(req?.headers?.["x-forwarded-proto"] || "").toLowerCase();
  const isHttps =
    process.env.NODE_ENV === "production" ||
    process.env.RENDER === "true" ||
    Boolean(req?.secure) ||
    forwardedProto === "https";

  const options = {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
    path: "/",
  };

  if (includeMaxAge) {
    options.maxAge = 24 * 60 * 60 * 1000;
  }

  return options;
}

export function extractBearerOrCookieToken(req) {
  const authHeader = req?.headers?.authorization;
  const bearerToken =
    typeof authHeader === "string" && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : typeof authHeader === "string"
        ? authHeader.split(" ")[1]
        : null;

  return req?.cookies?.token || bearerToken || null;
}
