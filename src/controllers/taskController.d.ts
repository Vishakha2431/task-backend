import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.js";
export declare function getTasks(req: AuthRequest, res: Response): Promise<void>;
export declare function getTask(req: AuthRequest, res: Response): Promise<void>;
export declare function createTask(req: AuthRequest, res: Response): Promise<void>;
export declare function updateTask(req: AuthRequest, res: Response): Promise<void>;
export declare function deleteTask(req: AuthRequest, res: Response): Promise<void>;
export declare function toggleTaskStatus(req: AuthRequest, res: Response): Promise<void>;
//# sourceMappingURL=taskController.d.ts.map