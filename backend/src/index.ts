import express from "express"
import session from "express-session"
import connectPgSimple from "connect-pg-simple"
import csrf from "csurf"
import rateLimit from "express-rate-limit"
import { Pool } from "pg"
import authRoutes from "./routes/auth.routes.js"
import courseRoutes from "./routes/course.routes.js"
import evaluationRoutes from "./routes/evaluation.routes.js" // add evaluation routes import
import { authMiddleware } from "./middleware/auth.middleware.js"
import { errorHandler } from "./middleware/error.middleware.js"

const app = express()
const PORT = process.env.PORT || 3001
const DATABASE_URL = process.env.DATABASE_URL || "postgresql://user:password@localhost:5432/spark_lms"

// Session store
const pgPool = new Pool({ connectionString: DATABASE_URL })
const SessionStore = connectPgSimple(session)

// Middleware
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ limit: "10mb", extended: true }))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
})
app.use(limiter)

// Session middleware
app.use(
  session({
    store: new SessionStore({ pool: pgPool }),
    secret: process.env.SESSION_SECRET || "dev-secret-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  }),
)

// CSRF protection (skip for specific routes)
const csrfProtection = csrf({ cookie: false })
app.use((req, res, next) => {
  if (req.path === "/auth/signup" || req.path === "/auth/login") {
    return next()
  }
  csrfProtection(req, res, next)
})

// Routes
app.use("/auth", authRoutes)
app.use("/courses", authMiddleware, courseRoutes)
app.use("/evaluate", evaluationRoutes) // register evaluation routes

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" })
})

// Error handling
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`)
})
