import "express-session"

declare module "express-session" {
  interface Session {
    userId?: string
    email?: string
    role?: string
    mfaVerified?: boolean
  }
  interface SessionData {
    userId?: string
    email?: string
    role?: string
    mfaVerified?: boolean
  }
}
