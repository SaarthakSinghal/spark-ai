export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number.parseInt(process.env.PORT || "3001"),
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://user:password@localhost:5432/spark_lms",
  SESSION_SECRET: process.env.SESSION_SECRET || "dev-secret",
  JUDGE0_API_URL: process.env.JUDGE0_API_URL || "http://localhost:2358",
  JUDGE0_API_KEY: process.env.JUDGE0_API_KEY || "",
}
