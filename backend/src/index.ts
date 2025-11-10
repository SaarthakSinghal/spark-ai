import express from "express";
import session from "express-session";
import csrf from "csurf";
import rateLimit from "express-rate-limit";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import courseRoutes from "./routes/course.routes.js";
import evaluationRoutes from "./routes/evaluation.routes.js";
import assignmentRoutes from "./routes/assignment.routes.js";
import submissionRoutes from "./routes/submission.routes.js";
import subjectRoutes from "./routes/subject.routes.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();
const PORT = Number.parseInt(process.env.PORT || "3002", 10);

// CORS middleware
// When using credentials, we cannot use origin: "*"
// We need to specify the actual frontend origin
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      // Check if origin is in allowed list
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        // In development, allow localhost with any port
        if (
          process.env.NODE_ENV !== "production" &&
          origin.startsWith("http://localhost:")
        ) {
          callback(null, true);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
    exposedHeaders: ["X-CSRF-Token"],
  })
);

// Middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Request logging middleware
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Session middleware (using MemoryStore for development)
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// CSRF protection (skip for specific routes)
const csrfProtection = csrf({ cookie: false });

// Generate CSRF token endpoint (must be before the protection middleware)
app.get("/auth/csrf-token", (req: express.Request, res: express.Response) => {
  // Apply CSRF middleware to generate token, but don't validate
  csrfProtection(req as any, res as any, () => {
    const token = (req as any).csrfToken ? (req as any).csrfToken() : null;
    if (token) {
      res.json({ csrfToken: token });
    } else {
      res.status(500).json({ error: "Failed to generate CSRF token" });
    }
  });
});

// Apply CSRF protection to all routes except public auth routes
app.use(
  (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Skip CSRF for public auth routes
    if (req.path === "/auth/signup" || req.path === "/auth/login") {
      return next();
    }
    // Type assertion needed due to Express 5 type compatibility with csurf
    csrfProtection(req as any, res as any, next);
  }
);

// Routes
app.use("/auth", authRoutes);
app.use("/courses", authMiddleware, courseRoutes);
app.use("/subjects", subjectRoutes);
app.use("/assignments", assignmentRoutes);
app.use("/submissions", submissionRoutes);
app.use("/evaluate", evaluationRoutes); // register evaluation routes

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Error handling
app.use(errorHandler);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running at http://localhost:${PORT}`);
  console.log(`Backend accessible at http://0.0.0.0:${PORT}`);
});
