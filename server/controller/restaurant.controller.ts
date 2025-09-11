import { Request, Response } from "express";
import { Restaurant } from "../models/restaurant.model";
import { Order } from "../models/order.model";
import { User } from "../models/user.model";
import { Menu } from "../models/menu.model";
import uploadImageOnCloudinary from "../utils/imageUpload";
import { Multer } from "multer";

interface MulterRequest extends Request {
    file?: Express.Multer.File;
}

// Get restaurant owner stats
export const getRestaurantOwnerStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.id;
    
    // Find all restaurants owned by this user
    const restaurants = await Restaurant.find({ user: userId });
    
    if (restaurants.length === 0) {
      res.status(404).json({
        success: false,
        message: "No restaurants found for this owner"
      });
      return;
    }

    // Get restaurant IDs
    const restaurantIds = restaurants.map(r => r._id);
    
    // Calculate stats
    const totalMenus = restaurants.reduce((sum, r) => sum + (r.menus?.length || 0), 0);
    
    const orders = await Order.find({ restaurant: { $in: restaurantIds } });
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(order => 
      ["pending", "confirmed", "preparing"].includes(order.status)
    ).length;
    
    // Calculate total revenue from all restaurants
    const totalRevenue = restaurants.reduce((sum, r) => sum + (r.totalEarnings || 0), 0);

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
    res.status(500).json({
      success: false,
      message: String(error)
    });
  }
};

// Get restaurant earnings details
export const getRestaurantEarnings = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.id;
    
    // Find restaurants owned by this user
    const restaurants = await Restaurant.find({ user: userId })
      .select('restaurantName totalEarnings')
      .sort({ totalEarnings: -1 });

    const earningsDetails = restaurants.map(restaurant => ({
      restaurantId: restaurant._id,
      restaurantName: restaurant.restaurantName,
      totalEarnings: restaurant.totalEarnings || 0
    }));

    res.status(200).json({
      success: true,
      earnings: earningsDetails
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: String(error)
    });
  }
};

export const createRestaurant = async (req: Request, res: Response): Promise<void> => {
  try {
    const { restaurantName, city, country, deliveryTime, cuisines } = req.body;
    const file = (req as any).file;
    const imageUrl = await uploadImageOnCloudinary(file as Express.Multer.File);
    const restaurant = await Restaurant.create({
      user: req.id,
      restaurantName,
      city,
      country,
      deliveryTime,
      cuisines: JSON.parse(cuisines),
      imageUrl,
    });
    res.status(201).json({
      success: true,
      message: "Restaurant added successfully",
      restaurant,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getRestaurant = async (req: Request, res: Response): Promise<void> => {
  try {
    const restaurant = await Restaurant.findOne({ user: req.id }).populate('menus');
    if (!restaurant) {
      res.status(404).json({
        success: false,
        restaurant: null,
        message: "Restaurant not found",
      });
      return;
    }
    res.status(200).json({ success: true, restaurant });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateRestaurant = async (req: Request, res: Response): Promise<void> => {
  try {
    const { restaurantName, city, country, deliveryTime, cuisines } = req.body;
    const file = (req as any).file;
    const restaurant = await Restaurant.findOne({ user: req.id });
    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
      return;
    }
    restaurant.restaurantName = restaurantName;
    restaurant.city = city;
    restaurant.country = country;
    restaurant.deliveryTime = deliveryTime;
    restaurant.cuisines = JSON.parse(cuisines);
    if (file) {
      const imageUrl = await uploadImageOnCloudinary(file as Express.Multer.File);
      restaurant.imageUrl = imageUrl;
    }
    await restaurant.save();
    res.status(200).json({
      success: true,
      message: "Restaurant updated successfully",
      restaurant,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getRestaurantOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const restaurant = await Restaurant.findOne({ user: req.id });
    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
      return;
    }
    const orders = await Order.find({ restaurant: restaurant._id })
      .populate('user', 'fullname email contact')
      .sort({ createdAt: -1 });
    
    // Transform orders to include proper customer information
    const transformedOrders = orders.map(order => ({
      _id: order._id,
      orderNumber: order._id.toString().slice(-8).toUpperCase(),
      customerName: order.deliveryDetails?.name || (order.user as any)?.fullname || 'Unknown',
      customerEmail: order.deliveryDetails?.email || (order.user as any)?.email || 'No email',
      customerContact: (order.user as any)?.contact || 'No contact',
      items: order.cartItems.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      totalAmount: (order.totalAmount / 100).toFixed(2), // Convert from paise to rupees
      status: order.status,
      paymentMethod: order.paymentMethod,
      isPaid: order.isPaid,
      deliveryDetails: order.deliveryDetails,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    }));
    
    res.status(200).json({
      success: true,
      orders: transformedOrders,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const order = await Order.findById(orderId);
    if (!order) {
      res.status(404).json({
        success: false,
        message: "Order not found",
      });
      return;
    }
    order.status = status;
    await order.save();
    res.status(200).json({
      success: true,
      message: "Status updated successfully",
      order,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const searchRestaurant = async (req: Request, res: Response): Promise<void> => {
  try {
    const searchText = req.params.searchText || "";
    const searchQuery = req.query.searchQuery as string || "";
    const selectedCuisines = ((req.query.selectedCuisines as string) || "").split(",").filter(cuisine => cuisine);
    const query: any = {};
    if (searchText) {
      query.$or = [
        { restaurantName: { $regex: searchText, $options: "i" } },
        { city: { $regex: searchText, $options: "i" } },
        { country: { $regex: searchText, $options: "i" } },
      ];
    }
    if (searchQuery) {
      query.$or = [
        { restaurantName: { $regex: searchQuery, $options: "i" } },
        { city: { $regex: searchQuery, $options: "i" } },
        { country: { $regex: searchQuery, $options: "i" } },
      ];
    }
    if (selectedCuisines.length > 0) {
      query.cuisines = { $in: selectedCuisines };
    }
    const restaurants = await Restaurant.find(query);
    res.status(200).json({
      success: true,
      data: restaurants,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getSingleRestaurant = async (req: Request, res: Response): Promise<void> => {
  try {
    const restaurantId = req.params.id;
    const restaurant = await Restaurant.findById(restaurantId).populate({
      path: "menus",
      options: { createdAt: -1 },
    });
    if (!restaurant) {
      res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
      return;
    }
    res.status(200).json({ success: true, restaurant });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
