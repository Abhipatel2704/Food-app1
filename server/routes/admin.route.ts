import express from "express";
import { isAuthenticated } from "../middlewares/isAuthenticated";
import { isAdmin } from "../middlewares/isAdmin";
import { createRestaurantOwner, getRestaurantOwners, getRestaurantOwnerById, updateRestaurantOwner, deleteRestaurantOwner, getAdminStats, getRestaurantOwnerStats, getAllRestaurants, deleteRestaurant } from "../controller/admin.controller";
import { addAdminUser, getAdmins } from "../controller/add-admin.controller";

const router = express.Router();

// Public route for initial admin setup
router.post("/add-admin", addAdminUser);

// Test endpoint for admin routes (no auth required for testing)
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Admin routes are working",
    timestamp: new Date().toISOString()
  });
});

// Re-enable authentication middleware
router.use(isAuthenticated);
router.use(isAdmin);

// Admin management routes
router.get("/admins", getAdmins);

// Restaurant owner management routes
router.post("/restaurant-owners", createRestaurantOwner);
router.get("/restaurant-owners", getRestaurantOwners);
router.get("/restaurant-owners/:id", getRestaurantOwnerById);
router.put("/restaurant-owners/:id", updateRestaurantOwner);
router.delete("/restaurant-owners/:id", deleteRestaurantOwner);

// Restaurant management routes
router.get("/restaurants", getAllRestaurants);
router.delete("/restaurants/:id", deleteRestaurant);

// Admin dashboard stats route
router.get("/stats", getAdminStats);

// Restaurant owner dashboard stats route
router.get("/restaurant/owner/stats", getRestaurantOwnerStats);

export default router;
