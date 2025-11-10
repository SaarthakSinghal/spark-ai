import { Router } from "express"
import { courseController } from "../courses/controller.js"
import { roleMiddleware } from "../middleware/auth.middleware.js"

const router: Router = Router()

// Only coordinators and admins can manage courses
router.post("/", roleMiddleware(["ADMIN", "COORDINATOR"]), courseController.createCourse)
router.get("/", courseController.listCourses)
router.get("/:id", courseController.getCourse)
router.put("/:id", roleMiddleware(["ADMIN", "COORDINATOR"]), courseController.updateCourse)
router.delete("/:id", roleMiddleware(["ADMIN", "COORDINATOR"]), courseController.deleteCourse)

export default router
