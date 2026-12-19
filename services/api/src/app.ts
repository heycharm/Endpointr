import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { pool } from "./db/index.js";

import { createTestExecutionRoutes } from "./routes/testExecution.routes.js";
import { createTestBatchExecutionRoutes } from "./routes/testBatchExecution.routes.js";
import openAPITestExecutionRoutes from "./routes/openAPITestExecution.routes.js";
import { createTestExecutionHistoryRoutes } from "./routes/testExecutionHistory.routes.js";
import { createTestExecutionAnalyticsRoutes } from "./routes/testExecutionAnalytics.routes.js";
import { createAIRoutes } from "./routes/ai.routes.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

const allowedOrigins = ["*"];

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(origin)
      ) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked origin: ${origin}`));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API routes
app.use("/api/test-execution", createTestExecutionRoutes(pool));
app.use("/api/test-execution/batch", createTestBatchExecutionRoutes(pool));
app.use("/api/test-execution/openapi", openAPITestExecutionRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/test-execution/history", createTestExecutionHistoryRoutes(pool));

app.use(
  "/api/test-execution/analytics",
  createTestExecutionAnalyticsRoutes(pool),
);

app.use("/api/test-execution/ai", createAIRoutes(pool));


// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Endpointr API is running",
    service: "api",
    timestamp: new Date().toISOString(),
  });
});

// Database health check
app.get("/api/health/db", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database, NOW() AS server_time",
    );

    res.status(200).json({
      success: true,
      message: "Database connection successful",
      database: result.rows[0].database,
      timestamp: result.rows[0].server_time,
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

export default app;
