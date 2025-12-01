import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
// Ensure environment variables are loaded
dotenv.config();
export const prisma = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
});
//# sourceMappingURL=prisma.js.map