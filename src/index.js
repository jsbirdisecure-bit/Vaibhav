import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import { getDatabase } from "./db.js";
import { logger } from "./utils/logger.js";
import { createRateLimiters } from "./middleware/rateLimiting.js";
import { errorHandler, ValidationError } from "./middleware/errorHandler.js";

// Routes
import verificationRoutes from "./routes/verification.js";
import adminRoutes from "./routes/admin.js";
import tempAccessRoutes from "./routes/tempAccess.js";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";

// Trust proxy - important for rate limiting in proxied environments
app.set('trust proxy', 1);

// Security middleware - configure helmet properly
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    }
  },
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:3000",
  credentials: true
}));

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Rate limiters
const limiters = createRateLimiters();
app.use("/api/", limiters.general);
app.use("/api/admin/", limiters.admin);

// Static files
app.use(express.static("public"));
app.use("/admin", express.static("admin"));

// HTML Routes - Serve static HTML files
app.get("/install", (req, res) => {
  res.sendFile(resolve(__dirname, "../public/install.html"));
});

app.get("/admin/", (req, res) => {
  res.sendFile(resolve(__dirname, "../admin/index.html"));
});

app.get("/admin/index.html", (req, res) => {
  res.sendFile(resolve(__dirname, "../admin/index.html"));
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: "2.1.0",
    environment: NODE_ENV
  });
});

// API Routes
app.use("/api/verify", verificationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/access", tempAccessRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: "Not Found",
    path: req.path,
    message: "The requested resource was not found"
  });
});

// Error handler
app.use(errorHandler);

// Graceful shutdown
process.on("SIGTERM", () => {
  logger.info("SIGTERM received, shutting down gracefully...");
  server.close(() => {
    logger.info("Server closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  logger.info("SIGINT received, shutting down gracefully...");
  server.close(() => {
    logger.info("Server closed");
    process.exit(0);
  });
});

// Start server
const server = app.listen(PORT, () => {
  logger.info(`[KEIFEI] Server running on http://localhost:${PORT}`);
  logger.info(`[KEIFEI] Environment: ${NODE_ENV}`);
  logger.info(`[KEIFEI] Admin Console: http://localhost:${PORT}/admin`);
  logger.info(`[KEIFEI] Installation: http://localhost:${PORT}/install`);
});

export default app;
