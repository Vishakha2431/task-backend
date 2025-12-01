import { prisma } from "../../prisma.js";
import { createTaskSchema, updateTaskSchema, taskQuerySchema, } from "../utils/validation.js";
export async function getTasks(req, res) {
    try {
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const query = taskQuerySchema.parse(req.query);
        const { page, limit, status, search } = query;
        const skip = (page - 1) * limit;
        const where = {
            ownerId: userId,
        };
        if (status) {
            where.status = status;
        }
        if (search) {
            where.OR = [
                {
                    title: {
                        contains: search,
                        mode: "insensitive",
                    },
                },
                {
                    description: {
                        contains: search,
                        mode: "insensitive",
                    },
                },
            ];
        }
        const [tasks, total] = await Promise.all([
            prisma.task.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    title: true,
                    description: true,
                    status: true,
                    createdAt: true,
                    updatedAt: true,
                },
            }),
            prisma.task.count({ where }),
        ]);
        res.json({
            tasks,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        throw error;
    }
}
export async function getTask(req, res) {
    try {
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const { id } = req.params;
        if (!id) {
            res.status(400).json({ error: "Task ID is required" });
            return;
        }
        const task = await prisma.task.findFirst({
            where: {
                id,
                ownerId: userId,
            },
        });
        if (!task) {
            res.status(404).json({ error: "Task not found" });
            return;
        }
        res.json(task);
    }
    catch (error) {
        throw error;
    }
}
export async function createTask(req, res) {
    try {
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const validatedData = createTaskSchema.parse(req.body);
        const { title, description } = validatedData;
        const task = await prisma.task.create({
            data: {
                title,
                description: description ?? null,
                ownerId: userId,
            },
        });
        res.status(201).json(task);
    }
    catch (error) {
        throw error;
    }
}
export async function updateTask(req, res) {
    try {
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const { id } = req.params;
        if (!id) {
            res.status(400).json({ error: "Task ID is required" });
            return;
        }
        const validatedData = updateTaskSchema.parse(req.body);
        const updateData = {};
        if (validatedData.title !== undefined)
            updateData.title = validatedData.title;
        if (validatedData.description !== undefined)
            updateData.description = validatedData.description;
        if (validatedData.status !== undefined)
            updateData.status = validatedData.status;
        const existingTask = await prisma.task.findFirst({
            where: {
                id,
                ownerId: userId,
            },
        });
        if (!existingTask) {
            res.status(404).json({ error: "Task not found" });
            return;
        }
        const task = await prisma.task.update({
            where: { id },
            data: updateData,
        });
        res.json(task);
    }
    catch (error) {
        throw error;
    }
}
export async function deleteTask(req, res) {
    try {
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const { id } = req.params;
        if (!id) {
            res.status(400).json({ error: "Task ID is required" });
            return;
        }
        const existingTask = await prisma.task.findFirst({
            where: {
                id,
                ownerId: userId,
            },
        });
        if (!existingTask) {
            res.status(404).json({ error: "Task not found" });
            return;
        }
        await prisma.task.delete({
            where: { id },
        });
        res.status(204).json({ message: "Task deleted successfully" });
    }
    catch (error) {
        throw error;
    }
}
export async function toggleTaskStatus(req, res) {
    try {
        const userId = req.userId;
        if (!userId) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const { id } = req.params;
        if (!id) {
            res.status(400).json({ error: "Task ID is required" });
            return;
        }
        const existingTask = await prisma.task.findFirst({
            where: {
                id,
                ownerId: userId,
            },
        });
        if (!existingTask) {
            res.status(404).json({ error: "Task not found" });
            return;
        }
        let newStatus;
        switch (existingTask.status) {
            case "TODO":
                newStatus = "IN_PROGRESS";
                break;
            case "IN_PROGRESS":
                newStatus = "DONE";
                break;
            case "DONE":
                newStatus = "TODO";
                break;
            case "ARCHIVED":
                newStatus = "TODO";
                break;
            default:
                newStatus = "TODO";
        }
        const task = await prisma.task.update({
            where: { id },
            data: { status: newStatus },
        });
        res.json(task);
    }
    catch (error) {
        throw error;
    }
}
//# sourceMappingURL=taskController.js.map