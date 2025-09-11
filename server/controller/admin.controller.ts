import { Request, Response } from "express";
import { User } from "../models/user.model";
import { Restaurant } from "../models/restaurant.model";
import { Order } from "../models/order.model";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken";

// Create a new restaurant owner
export const createRestaurantOwner = async (req: Request, res: Response): Promise<void> => {
    try {
        const { fullname, email, password, contact, restaurantName, city, country, deliveryTime, cuisines, imageUrl } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(400).json({
                success: false,
                message: "User already exists with this email"
            });
            return;
        }

        // Create new restaurant owner
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            fullname,
            email,
            password: hashedPassword,
            contact,
            role: 'restaurant_owner',
            isVerified: true
        });

        // Create restaurant for this owner
        const restaurant = await Restaurant.create({
            user: user._id,
            restaurantName,
            city,
            country,
            deliveryTime,
            cuisines,
            imageUrl
        });

        res.status(201).json({
            success: true,
            message: "Restaurant owner created successfully",
            data: {
                user: {
                    id: user._id,
                    fullname: user.fullname,
                    email: user.email,
                    role: user.role
                },
                restaurant
            }
        });
    } catch (error) {
        console.error("Error creating restaurant owner:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get all restaurant owners
export const getRestaurantOwners = async (req: Request, res: Response): Promise<void> => {
    try {
        // Get all restaurant owners with their associated restaurants
        const owners = await User.find({ role: 'restaurant_owner' })
            .select('-password')
            .lean();

        // Get restaurants for each owner
        const ownersWithRestaurants = await Promise.all(
            owners.map(async (owner) => {
                const restaurants = await Restaurant.find({ user: owner._id })
                    .select('restaurantName city country imageUrl')
                    .lean();
                
                return {
                    ...owner,
                    restaurants: restaurants
                };
            })
        );

        res.status(200).json({
            success: true,
            data: ownersWithRestaurants
        });
    } catch (error) {
        console.error("Error fetching restaurant owners:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get restaurant owner by ID
export const getRestaurantOwnerById = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        
        const owner = await User.findById(id)
            .select('-password')
            .lean();

        if (!owner || owner.role !== 'restaurant_owner') {
            res.status(404).json({
                success: false,
                message: "Restaurant owner not found"
            });
            return;
        }

        // Get restaurants for this owner
        const restaurants = await Restaurant.find({ user: id })
            .select('restaurantName city country imageUrl deliveryTime cuisines')
            .lean();

        const ownerWithRestaurants = {
            ...owner,
            restaurants: restaurants
        };

        res.status(200).json({
            success: true,
            data: ownerWithRestaurants
        });
    } catch (error) {
        console.error("Error fetching restaurant owner:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Update restaurant owner
export const updateRestaurantOwner = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { fullname, email, contact } = req.body;

        const owner = await User.findByIdAndUpdate(
            id,
            { fullname, email, contact },
            { new: true }
        ).select('-password');

        if (!owner || owner.role !== 'restaurant_owner') {
            res.status(404).json({
                success: false,
                message: "Restaurant owner not found"
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Restaurant owner updated successfully",
            data: owner
        });
    } catch (error) {
        console.error("Error updating restaurant owner:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Delete restaurant owner
export const deleteRestaurantOwner = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const owner = await User.findById(id);
        if (!owner || owner.role !== 'restaurant_owner') {
            res.status(404).json({
                success: false,
                message: "Restaurant owner not found"
            });
            return;
        }

        // Delete associated restaurants
        await Restaurant.deleteMany({ user: id });
        
        // Delete user
        await User.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: "Restaurant owner deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting restaurant owner:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Delete restaurant (admin endpoint)
export const deleteRestaurant = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const restaurant = await Restaurant.findById(id);
        if (!restaurant) {
            res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
            return;
        }

        // Delete the restaurant
        await Restaurant.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: "Restaurant deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting restaurant:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get all restaurants (admin endpoint)
export const getAllRestaurants = async (req: Request, res: Response): Promise<void> => {
    try {
        console.log("=== GET ALL RESTAURANTS REQUEST ===");
        console.log("User ID:", req.id);
        console.log("Request headers:", req.headers);
        
        // Check if user is authenticated
        if (!req.id) {
            res.status(401).json({
                success: false,
                message: "User not authenticated"
            });
            return;
        }
        
        // Get all restaurants with populated user data
        const restaurants = await Restaurant.find()
            .populate({
                path: 'user',
                model: 'User',
                select: 'fullname email'
            })
            .select('-menus')
            .sort({ createdAt: -1 });

        console.log("Found restaurants:", restaurants.length);
        console.log("First restaurant:", restaurants[0]);

        // Calculate total earnings for each restaurant from orders
        const restaurantsWithEarnings = await Promise.all(
            restaurants.map(async (restaurant) => {
                try {
                    // Calculate total earnings from completed orders
                    const completedOrders = await Order.find({ 
                        restaurant: restaurant._id, 
                        status: 'delivered' 
                    });
                    
                    // order.totalAmount is stored in paise; convert to rupees for display
                    const totalEarningsPaise = completedOrders.reduce((sum, order) => {
                        return sum + (order.totalAmount || 0);
                    }, 0);
                    const totalEarnings = totalEarningsPaise / 100;

                    // Return restaurant with calculated earnings
                    return {
                        ...restaurant.toObject(),
                        totalEarnings: totalEarnings
                    };
                } catch (error) {
                    console.error(`Error calculating earnings for restaurant ${restaurant._id}:`, error);
                    return {
                        ...restaurant.toObject(),
                        totalEarnings: 0
                    };
                }
            })
        );

        res.status(200).json({
            success: true,
            data: restaurantsWithEarnings
        });
    } catch (error) {
        console.error("Error fetching all restaurants:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get admin dashboard stats
export const getAdminStats = async (req: Request, res: Response): Promise<void> => {
    try {
        // Get total restaurant owners count
        const totalOwners = await User.countDocuments({ role: 'restaurant_owner' });
        
        // Get total restaurants count
        const totalRestaurants = await Restaurant.countDocuments();
        
        // Get total orders count
        const totalOrders = await Order.countDocuments();
        
        // Get pending approvals (restaurants that are not yet approved)
        // For now, we'll count all restaurants as approved since there's no approval field
        // You can modify this later based on your approval workflow
        const pendingApprovals = 0; // Placeholder for pending approvals
        
        res.status(200).json({
            success: true,
            data: {
                totalOwners,
                totalRestaurants,
                totalOrders,
                pendingApprovals
            }
        });
    } catch (error) {
        console.error("Error fetching admin stats:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get restaurant owner stats
export const getRestaurantOwnerStats = async (req: Request, res: Response): Promise<void> => {
    try {
        const restaurant = await Restaurant.findOne({ user: req.id }).populate('menus');
        if (!restaurant) {
            res.status(404).json({
                success: false,
                message: "Restaurant not found"
            });
            return;
        }

        // Count total menus
        const totalMenus = restaurant.menus.length;
        
        // Count total orders for this restaurant
        const totalOrders = await Order.countDocuments({ restaurant: restaurant._id });
        
        // Count pending orders
        const pendingOrders = await Order.countDocuments({ 
            restaurant: restaurant._id, 
            status: { $in: ['pending', 'confirmed', 'preparing'] } 
        });
        
        // Calculate total revenue (sum of all completed orders)
        const completedOrders = await Order.find({ 
            restaurant: restaurant._id, 
            status: 'delivered' 
        });
        // Convert from paise to rupees for response
        const totalRevenuePaise = completedOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
        const totalRevenue = totalRevenuePaise / 100;

        res.status(200).json({
            success: true,
            stats: {
                totalMenus,
                totalOrders,
                pendingOrders,
                totalRevenue
            }
        });
    } catch (error) {
        console.error("Error fetching restaurant owner stats:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
