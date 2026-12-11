const normalizeOrigin = (origin) => origin.trim().replace(/\/+$/, "");

export const allowedOrigins = new Set(
  (
    process.env.CORS_ORIGINS ??
    "http://localhost:5173,http://127.0.0.1:5173,https://pulse-works-ai-nine.vercel.app"
  )
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean)
);