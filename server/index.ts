import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    log("🚀 Starting server initialization...");
    
    // Log environment information
    const nodeEnv = app.get("env");
    const isProduction = nodeEnv === "production";
    const isDeployment = process.env.REPLIT_DEPLOYMENT === "1";
    
    log(`Environment: ${nodeEnv}`);
    log(`Production mode: ${isProduction}`);
    log(`Replit deployment: ${isDeployment}`);
    
    // Register API routes (this also initializes database connection)
    log("Registering API routes...");
    const server = await registerRoutes(app);
    log("✅ API routes registered successfully");

    // Error handling middleware
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      
      log(`❌ Error: ${status} - ${message}`);
      console.error("Error details:", err);

      res.status(status).json({ message });
    });

    // Setup frontend serving
    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (nodeEnv === "development") {
      log("Setting up Vite development server...");
      await setupVite(app, server);
      log("✅ Vite development server ready");
    } else {
      log("Setting up static file serving for production...");
      serveStatic(app);
      log("✅ Static file serving configured");
    }

    // ALWAYS serve the app on the port specified in the environment variable PORT
    // Other ports are firewalled. Default to 5000 if not specified.
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = parseInt(process.env.PORT || '5000', 10);
    
    log(`Starting HTTP server on port ${port}...`);
    
    server.listen({
      port,
      host: "0.0.0.0",
      reusePort: true,
    }, () => {
      log(`✅ Server successfully started!`);
      log(`🌐 Listening on http://0.0.0.0:${port}`);
      log(`📊 Environment: ${nodeEnv}`);
    });

    // Handle server errors
    server.on('error', (err: any) => {
      log(`❌ Server error: ${err.message}`);
      console.error("Server error details:", err);
      process.exit(1);
    });

  } catch (error: any) {
    log(`❌ Fatal error during server initialization: ${error.message}`);
    console.error("Initialization error details:", error);
    console.error("Stack trace:", error.stack);
    process.exit(1);
  }
})();
