import { Request, Response } from "express";
import { User } from "../models/user.model";
import bcrypt from "bcryptjs";

// Simple function to add admin user
export const addAdminUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const { fullname, email, password, contact } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(400).json({
                success: false,
                message: "User already exists with this email"
            });
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create admin user
        const admin = await User.create({
            fullname,
            email,
            password: hashedPassword,
            contact,
            role: 'admin',
            admin: true,
            isVerified: true
        });

        res.status(201).json({
            success: true,
            message: "Admin user created successfully",
            data: {
                id: admin._id,
                fullname: admin.fullname,
                email: admin.email,
                role: admin.role
            }
        });
    } catch (error) {
        console.error("Error adding admin:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get all users with admin role
export const getAdmins = async (req: Request, res: Response): Promise<void> => {
    try {
        const admins = await User.find({ role: 'admin' }).select('-password');
        
        res.status(200).json({
            success: true,
            data: admins
        });
    } catch (error) {
        console.error("Error fetching admins:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
