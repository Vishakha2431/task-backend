import type { Request, Response, NextFunction } from "express";
export type AuthRequest = Request & {
    userId?: string;
};
export declare function authenticateToken(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=auth.d.ts.map