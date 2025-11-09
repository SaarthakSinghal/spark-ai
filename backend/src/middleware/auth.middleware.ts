import type { Request, Response, NextFunction } from "express"

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session?.userId) {
    return res.status(401).json({ error: "Unauthorized" })
  }
  next()
}

export const roleMiddleware = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session?.userId || !allowedRoles.includes(req.session?.role)) {
      return res.status(403).json({ error: "Forbidden" })
    }
    next()
  }
}

declare global {
  namespace Express {
    interface Session {
      userId?: string
      email?: string
      role?: string
      mfaVerified?: boolean
    }
  }
}
