
require("dotenv").config();

const express = require("express");
const walletRoutes = require("./wallet");

const app = express();

// Security and JSON settings
app.disable("x-powered-by");
app.use(express.json({ limit: "50Mb" }));
app.use(express.urlencoded({ extended: false, limit: "20kb" }));

// API Home Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    name: "Voice Chat API",
    status: "running",
    version: "1.0.0",
    message: "Welcome to Voice Chat API"
  });
});

// API Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Wallet Routes
app.use("/api", walletRoutes);

// 404 Route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found"
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Error:", err.message);

  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      error: "Invalid JSON format"
    });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      error: "Request body is too large"
    });
  }

  res.status(err.status || 500).json({
    success: false,
    error: "Internal server error"
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("  VOICE CHAT API SERVER");
  console.log("--------------------------------");
  console.log(`Status: RUNNING`);
  console.log(`Port: ${PORT}`);
  console.log(`URL: http://localhost:${PORT}`);
  console.log("--------------------------------");
});

// Handle server errors
server.on("error", (error) => {
  console.error("Server failed to start:", error.message);
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("Server shutting down...");
  server.close(() => {
    console.log("Server stopped successfully");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("Server shutting down...");
  server.close(() => {
    console.log("Server stopped successfully");
    process.exit(0);
  });
});
