import express from "express"
import {isAuthenticated} from "../middlewares/isAuthenticated";
import { createCheckoutSession, getOrders, razorpayWebhook, testRazorpayConnection, getAllOrders, createCashOnDeliveryOrder } from "../controller/order.controller";
import { getOrderById } from "../controller/order.controller";
import Razorpay from "razorpay";
const router = express.Router();

router.route("/").get(isAuthenticated, getOrders);
router.route("/checkout/create-checkout-session").post(isAuthenticated, createCheckoutSession);
router.route("/cash-on-delivery").post(isAuthenticated, createCashOnDeliveryOrder);
router.route("/webhook").post(express.json(), razorpayWebhook);
router.get("/test-razorpay-connection", testRazorpayConnection);
router.route("/all").get(isAuthenticated, getAllOrders);
router.route("/:orderId").get(getOrderById);

// Debug endpoint to check restaurants
router.get("/debug/restaurants", async (req, res) => {
  try {
    const { Restaurant } = require("../models/restaurant.model");
    const restaurants = await Restaurant.find({}).select('_id restaurantName city');
    res.json({
      success: true,
      count: restaurants.length,
      restaurants: restaurants
    });
  } catch (error: any) {
    res.json({
      success: false,
      error: error?.message || "Unknown error"
    });
  }
});

// Test endpoint for cash on delivery
router.get("/test-cod", (req, res) => {
  res.json({
    success: true,
    message: "Cash on delivery endpoint is working",
    timestamp: new Date().toISOString()
  });
});

export default router;
