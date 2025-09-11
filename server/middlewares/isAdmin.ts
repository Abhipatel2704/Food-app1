import { NextFunction, Request, Response } from "express";
import { User } from "../models/user.model";

export const isAdmin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        console.log("=== ADMIN MIDDLEWARE CHECK ===");
        console.log("Request path:", req.path);
        console.log("User ID:", req.id);
        
        // First check if user is authenticated
        if (!req.id) {
            console.log("No user ID found - not authenticated");
            res.status(401).json({
                success: false,
                message: "User not authenticated"
            });
            return;
        }

        // Check if user exists and has admin role
        const user = await User.findById(req.id);
        console.log("User found:", user ? { id: user._id, fullname: user.fullname, role: user.role } : "Not found");
        
        if (!user) {
            console.log("User not found in database");
            res.status(401).json({
                success: false,
                message: "User not found"
            });
            return;
        }

        if (user.role !== 'admin') {
            console.log("User role is not admin:", user.role);
            res.status(403).json({
                success: false,
                message: "Access denied. Admin role required."
            });
            return;
        }

        console.log("Admin access granted for user:", user.fullname);
        next();
    } catch (error) {
        console.error("Admin middleware error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
