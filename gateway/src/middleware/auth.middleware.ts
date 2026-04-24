import axios from "axios";
import { Request, Response, NextFunction } from "express";

// @ts-ignore
export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "No token provided" });
    }

    try {
        const response = await axios.post("http://localhost:3001/api/auth/validate", {
            token,
        });

        req.headers["x-user-id"] = response.data.id;
        req.headers["x-user-role"] = response.data.role;
        next();
    } catch (err) {
        res.status(401).json({ message: "Invalid token" });
    }
};