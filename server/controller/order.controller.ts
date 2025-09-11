  import { Request, Response } from "express";
import { Order } from "../models/order.model";
import { Restaurant } from "../models/restaurant.model";
import { User } from "../models/user.model";

// Get all orders for a user
export const getOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.id;
    const orders = await Order.find({ user: userId })
      .populate('restaurant', 'restaurantName imageUrl city')
      .sort({ createdAt: -1 });
    
    res.status(200).json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: String(error) });
  }
};

// Get all orders (admin)
export const getAllOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    console.log("=== GET ALL ORDERS REQUEST ===");
    console.log("User ID:", req.id);
    console.log("Request headers:", req.headers);
    
    // Check if user is admin
    const user = await User.findById(req.id);
    if (!user || user.role !== 'admin') {
      console.log("User not found or not admin:", { userId: req.id, userRole: user?.role });
      res.status(403).json({ 
        success: false, 
        message: "Access denied. Admin role required." 
      });
      return;
    }

    console.log("User is admin:", user.fullname, user.role);

    const orders = await Order.find()
      .populate('user', 'fullname email')
      .populate('restaurant', 'restaurantName city country') // Add more fields for debugging
      .sort({ createdAt: -1 });
    
    // Add detailed logging for debugging
    console.log("Found orders:", orders.length);
    if (orders.length > 0) {
      console.log("First order structure:", JSON.stringify(orders[0], null, 2));
      console.log("First order restaurant:", orders[0].restaurant);
      console.log("First order restaurant type:", typeof orders[0].restaurant);
      const populatedRestaurant = orders[0].restaurant as any;
      console.log("First order restaurant ID:", populatedRestaurant?._id);
      console.log("First order restaurant name:", populatedRestaurant?.restaurantName);
    }
    
    res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error("Error in getAllOrders:", error);
    res.status(500).json({ success: false, message: String(error) });
  }
};

// Get order by ID
export const getOrderById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId)
      .populate('user', 'name email')
      .populate('restaurant', 'name');
    
    if (!order) {
      res.status(404).json({ success: false, message: "Order not found" });
      return;
    }
    
    res.status(200).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: String(error) });
  }
};

// Create checkout session (placeholder for future implementation)
export const createCheckoutSession = async (req: Request, res: Response): Promise<void> => {
  res.status(501).json({ success: false, message: "Checkout session creation not implemented yet" });
};

// Razorpay webhook handler (placeholder for future implementation)
export const razorpayWebhook = async (req: Request, res: Response): Promise<void> => {
  res.status(501).json({ success: false, message: "Razorpay webhook not implemented yet" });
};

// Test Razorpay connection (placeholder for future implementation)
export const testRazorpayConnection = async (req: Request, res: Response): Promise<void> => {
  res.status(501).json({ success: false, message: "Razorpay connection test not implemented yet" });
};

// Cash on Delivery endpoint - FIXED VERSION
export const createCashOnDeliveryOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    console.log("=== CASH ON DELIVERY ORDER REQUEST ===");
    console.log("Request body:", JSON.stringify(req.body, null, 2));
    console.log("User ID:", req.id);
    console.log("Request headers:", req.headers);
    console.log("Cookies:", req.cookies);
    
    const {
      cartItems,
      deliveryDetails,
      restaurantId,
      totalAmount,
    } = req.body;

    // Validate required fields
    if (!cartItems || !deliveryDetails || !restaurantId || totalAmount === undefined) {
      res.status(400).json({
        success: false,
        message: "Missing required fields: cartItems, deliveryDetails, restaurantId, or totalAmount",
      });
      return;
    }

    // Validate delivery details
    if (!deliveryDetails.name || !deliveryDetails.email || !deliveryDetails.address || !deliveryDetails.city) {
      res.status(400).json({
        success: false,
        message: "Missing delivery details: name, email, address, or city",
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(deliveryDetails.email)) {
      res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
      return;
    }

    // Validate cart items
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      res.status(400).json({
        success: false,
        message: "Cart items must be a non-empty array",
      });
      return;
    }

    // Validate each cart item
    for (const item of cartItems) {
      if (!item.menuId || !item.name || item.price === undefined || !item.quantity) {
        res.status(400).json({
          success: false,
          message: "Each cart item must have menuId, name, price, and quantity",
        });
        return;
      }
    }

    // Validate amount
    const numericTotalAmount = Number(totalAmount);
    if (isNaN(numericTotalAmount) || numericTotalAmount <= 0) {
      res.status(400).json({
        success: false,
        message: "Total amount must be a positive number",
      });
      return;
    }

    // Enhanced restaurant ID validation and handling with comprehensive debugging
    let cleanRestaurantId = String(restaurantId).trim();
    
    console.log("=== BACKEND RESTAURANT DEBUG ===");
    console.log("Raw restaurantId from request:", restaurantId);
    console.log("Type of restaurantId:", typeof restaurantId);
    console.log("Clean restaurantId:", cleanRestaurantId);
    console.log("Length:", cleanRestaurantId.length);
    console.log("Regex test result:", /^[0-9a-fA-F]{24}$/.test(cleanRestaurantId));
    
    // Validate MongoDB ObjectId format
    if (!cleanRestaurantId || !cleanRestaurantId.match(/^[0-9a-fA-F]{24}$/)) {
      res.status(400).json({
        success: false,
        message: `Invalid restaurant ID format: "${cleanRestaurantId}". Expected 24-character hex string.`,
      });
      return;
    }

    // Find restaurant
    const restaurant = await Restaurant.findById(cleanRestaurantId);
    
    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: `Restaurant with ID "${cleanRestaurantId}" not found.`,
      });
      return;
    }

    // Create order
    const order = new Order({
      restaurant: cleanRestaurantId,
      user: req.id,
      deliveryDetails: deliveryDetails,
      cartItems: cartItems,
      totalAmount: numericTotalAmount * 100, // Store amount in paise for consistency
      status: "confirmed",
      paymentMethod: "cash_on_delivery",
      isPaid: false,
    });

    await order.save();

    // Update restaurant earnings - CRITICAL FIX
    const updatedRestaurant = await Restaurant.findByIdAndUpdate(
      cleanRestaurantId,
      { $inc: { totalEarnings: numericTotalAmount } }, // Keep earnings in rupees
      { new: true }
    );

    console.log(`✅ SUCCESS: Added ₹${numericTotalAmount} to restaurant ${restaurant.restaurantName}. New total earnings: ₹${updatedRestaurant?.totalEarnings}`);

    res.status(201).json({
      success: true,
      orderId: order._id,
      message: "Order placed successfully with cash on delivery",
      restaurantName: restaurant.restaurantName,
      amountAdded: numericTotalAmount,
      newRestaurantEarnings: updatedRestaurant?.totalEarnings
    });
  } catch (error) {
    console.error("❌ Cash on Delivery Error:", error);
    
    if (error instanceof Error) {
      if (error.name === 'ValidationError') {
        res.status(400).json({ 
          success: false, 
          message: "Invalid order data. Please check all required fields." 
        });
      } else if (error.name === 'CastError') {
        res.status(400).json({ 
          success: false, 
          message: "Invalid restaurant ID format." 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to process order. Please try again." 
        });
      }
    } else {
      res.status(500).json({ 
        success: false, 
        message: "An unexpected error occurred. Please try again." 
      });
    }
  }
};
