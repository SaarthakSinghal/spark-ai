import { Router } from "express";
import { assignmentController } from "../assignments/controller.js";
import {
  authMiddleware,
  roleMiddleware,
} from "../middleware/auth.middleware.js";

const router: Router = Router();

// All routes require authentication
router.use(authMiddleware);

// Create assignment (teacher only)
router.post(
  "/",
  roleMiddleware(["TEACHER", "ADMIN"]),
  assignmentController.createAssignment
);

// List assignments (all authenticated users)
router.get("/", assignmentController.listAssignments);

// Get assignment by ID
router.get("/:id", assignmentController.getAssignment);

// Update assignment (teacher/admin)
router.put(
  "/:id",
  roleMiddleware(["TEACHER", "ADMIN"]),
  assignmentController.updateAssignment
);

// Delete assignment (teacher/admin)
router.delete(
  "/:id",
  roleMiddleware(["TEACHER", "ADMIN"]),
  assignmentController.deleteAssignment
);

// Get assignment test cases (for code editor)
router.get(
  "/:id/test-cases",
  roleMiddleware(["STUDENT", "TEACHER", "ADMIN"]),
  assignmentController.getAssignmentTestCases
);

export default router;
