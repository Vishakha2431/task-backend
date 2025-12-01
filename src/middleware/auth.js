import { verifyAccessToken } from "../utils/jwt.js";
export async function authenticateToken(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN
        if (!token) {
            res.status(401).json({ error: "Access token required" });
            return;
        }
        const payload = verifyAccessToken(token);
        req.userId = payload.userId;
        next();
    }
    catch (error) {
        res.status(401).json({ error: "Invalid or expired token" });
    }
}
//# sourceMappingURL=auth.js.map