const defaultOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://pulse-works-ai-nine.vercel.app",
];

const environmentOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

export const allowedOrigins = new Set([
  ...defaultOrigins,
  ...environmentOrigins,
]);

console.log("Allowed CORS Origins:", [...allowedOrigins]);