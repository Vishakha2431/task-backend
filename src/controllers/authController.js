import { prisma } from "../../prisma.js";
import { hashPassword, comparePassword } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { registerSchema, loginSchema } from "../utils/validation.js";
export async function register(req, res) {
    try {
        const validatedData = registerSchema.parse(req.body);
        const { email, password } = validatedData;
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            res.status(400).json({ error: "User with this email already exists" });
            return;
        }
        const passwordHash = await hashPassword(password);
        const user = await prisma.user.create({
            data: {
                email,
                passwordHash,
            },
            select: {
                id: true,
                email: true,
            },
        });
        const accessToken = generateAccessToken({ userId: user.id });
        const refreshToken = generateRefreshToken({ userId: user.id });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt,
            },
        });
        res.status(201).json({
            user,
            accessToken,
            refreshToken,
        });
    }
    catch (error) {
        throw error;
    }
}
export async function login(req, res) {
    try {
        const validatedData = loginSchema.parse(req.body);
        const { email, password } = validatedData;
        const user = await prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            res.status(401).json({ error: "Invalid email or password" });
            return;
        }
        const isValidPassword = await comparePassword(password, user.passwordHash);
        if (!isValidPassword) {
            res.status(401).json({ error: "Invalid email or password" });
            return;
        }
        const accessToken = generateAccessToken({ userId: user.id });
        const refreshToken = generateRefreshToken({ userId: user.id });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt,
            },
        });
        res.json({
            user: {
                id: user.id,
                email: user.email,
            },
            accessToken,
            refreshToken,
        });
    }
    catch (error) {
        throw error;
    }
}
export async function logout(req, res) {
    try {
        const refreshToken = req.body.refreshToken ||
            (req.headers.authorization && req.headers.authorization.split(" ")[1]);
        if (!refreshToken) {
            res.status(400).json({ error: "Refresh token required" });
            return;
        }
        try {
            verifyRefreshToken(refreshToken);
        }
        catch (error) {
            // ignore
        }
        await prisma.refreshToken.deleteMany({
            where: {
                token: refreshToken,
            },
        });
        res.json({ message: "Logged out successfully" });
    }
    catch (error) {
        res.status(500).json({ error: "Error during logout" });
    }
}
export async function refresh(req, res) {
    try {
        const refreshToken = req.body.refreshToken ||
            (req.headers.authorization && req.headers.authorization.split(" ")[1]);
        if (!refreshToken) {
            res.status(401).json({ error: "Refresh token required" });
            return;
        }
        const payload = verifyRefreshToken(refreshToken);
        const storedToken = await prisma.refreshToken.findUnique({
            where: { token: refreshToken },
        });
        if (!storedToken) {
            res.status(401).json({ error: "Refresh token has been revoked" });
            return;
        }
        if (storedToken.expiresAt < new Date()) {
            await prisma.refreshToken.delete({
                where: { id: storedToken.id },
            });
            res.status(401).json({ error: "Refresh token has expired" });
            return;
        }
        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: {
                id: true,
                email: true,
            },
        });
        if (!user) {
            res.status(401).json({ error: "User not found" });
            return;
        }
        await prisma.refreshToken.delete({
            where: { id: storedToken.id },
        });
        const newAccessToken = generateAccessToken({ userId: user.id });
        const newRefreshToken = generateRefreshToken({ userId: user.id });
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);
        await prisma.refreshToken.create({
            data: {
                token: newRefreshToken,
                userId: user.id,
                expiresAt,
            },
        });
        res.json({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        });
    }
    catch (error) {
        res.status(401).json({ error: "Invalid or expired refresh token" });
    }
}
//# sourceMappingURL=authController.js.map