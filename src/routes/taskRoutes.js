import { Router } from "express";
import { getTasks, getTask, createTask, updateTask, deleteTask, toggleTaskStatus, } from "../controllers/taskController.js";
import { authenticateToken } from "../middleware/auth.js";
const router = Router();
router.use(authenticateToken);
router.get("/", getTasks);
router.post("/", createTask);
router.get("/:id", getTask);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);
router.patch("/:id/toggle", toggleTaskStatus);
export default router;
//# sourceMappingURL=taskRoutes.js.map