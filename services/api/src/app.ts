import express from "express";
import cors from "cors";
import { pool } from "./db/index.js";
import testExecutionRoutes from "./routes/testExecution.routes.js";
import testBatchExecutionRoutes from "./routes/testBatchExecution.routes.js";
import openAPITestExecutionRoutes from "./routes/openAPITestExecution.routes.js";
import { createTestExecutionHistoryRoutes } from "./routes/testExecutionHistory.routes.js";

const app = express();

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/api/test-execution", testExecutionRoutes);
app.use("/api/test-execution/batch", testBatchExecutionRoutes);
app.use("/api/test-execution/openapi", openAPITestExecutionRoutes);
app.use("/api/test-execution/history", createTestExecutionHistoryRoutes(pool));

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Endpointr API is running",
    service: "api",
    timestamp: new Date().toISOString(),
  });
});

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
