import cors from "cors";
import express from "express";
import helmet from "helmet";

import aiRouter from "./routes/ai.js";
import tasksRouter from "./routes/tasks.js";
import usersRouter from "./routes/users.js";

import { allowedOrigins } from "./cors.js";
import { ApiError, errorHandler, notFoundHandler } from "./errors.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin(origin, callback) {
      const normalizedOrigin = origin?.replace(/\/+$/, "");

      console.log("Incoming Origin:", origin);

      if (!origin || allowedOrigins.has(normalizedOrigin)) {
        callback(null, true);
      } else {
        console.error("Blocked Origin:", origin);

        callback(
          new ApiError(
            403,
            "ORIGIN_NOT_ALLOWED",
            "This origin is not allowed."
          )
        );
      }
    },

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],

    credentials: true,

    optionsSuccessStatus: 204,
  })
);

// JSON middleware
app.use(express.json({ limit: "10kb" }));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "PulseWorks API is running",
  });
});

// API routes
app.use("/api/ai", aiRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/users", usersRouter);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;