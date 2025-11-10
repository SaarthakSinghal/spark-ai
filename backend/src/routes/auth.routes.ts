import { Router } from "express"
import { authControllers } from "../auth/controllers.js"
import { authMiddleware } from "../middleware/auth.middleware.js"

const router: Router = Router()

router.post("/signup", authControllers.signup)
router.post("/login", authControllers.login)
router.post("/mfa/verify", authControllers.verifyMFA)
router.post("/logout", authMiddleware, authControllers.logout)
router.post("/mfa/setup", authMiddleware, authControllers.setupMFA)
router.post("/mfa/enable", authMiddleware, authControllers.enableMFA)
router.get("/me", authMiddleware, authControllers.getCurrentUser)
router.put("/username", authMiddleware, authControllers.updateUsername)

export default router
