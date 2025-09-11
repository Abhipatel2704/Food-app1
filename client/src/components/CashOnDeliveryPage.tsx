import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCartStore } from "@/store/useCartStore";
import { useUserStore } from "@/store/useUserStore";
import { Button } from "./ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const CashOnDeliveryPage = () => {
  const navigate = useNavigate();
  const { cart, clearCart } = useCartStore();
  const { user } = useUserStore();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");

  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  useEffect(() => {
    if (cart.length === 0) {
      navigate("/");
    }
  }, [cart, navigate]);

  const handlePlaceOrder = async () => {
    console.log("🚀 Place Order button clicked!");
    console.log("Current loading state:", loading);
    console.log("User data:", user);
    console.log("Cart data:", cart);
    
    setLoading(true);
    try {
      // Use user's existing profile details for delivery
      const deliveryDetails = {
        name: user?.fullname || "Customer",
        email: user?.email || "",
        address: user?.address || "Please update your address in profile",
        city: user?.city || "Please update your city in profile"
      };

      // Validate user profile completeness
      if (!user?.fullname || !user?.email || !user?.address || !user?.city) {
        toast.error("Please complete your profile information (name, email, address, city) before placing order");
        setLoading(false);
        return;
      }

      // Simplified restaurant ID detection
      let restaurantId: string | null = null;

      // First try to get from cart items
      if (cart.length > 0) {
        const cartRestaurantId = cart.find(item => item.restaurantId)?.restaurantId;
        if (cartRestaurantId && /^[0-9a-fA-F]{24}$/.test(cartRestaurantId)) {
          restaurantId = cartRestaurantId;
        }
      }

      // If not found in cart, try URL parameter
      if (!restaurantId) {
        const urlRestaurantId = new URLSearchParams(window.location.search).get('restaurantId');
        if (urlRestaurantId && /^[0-9a-fA-F]{24}$/.test(urlRestaurantId)) {
          restaurantId = urlRestaurantId;
        }
      }

      // If still not found, try localStorage
      if (!restaurantId) {
        const storedRestaurantId = localStorage.getItem('selectedRestaurantId');
        if (storedRestaurantId && /^[0-9a-fA-F]{24}$/.test(storedRestaurantId)) {
          restaurantId = storedRestaurantId;
        }
      }

      console.log("=== RESTAURANT ID DEBUG ===");
      console.log("Restaurant ID found:", restaurantId);
      console.log("Cart items:", cart.map(item => ({ name: item.name, restaurantId: item.restaurantId })));
      console.log("URL params:", new URLSearchParams(window.location.search).get('restaurantId'));
      console.log("LocalStorage:", localStorage.getItem('selectedRestaurantId'));
      console.log("=== END DEBUG ===");

      // If no restaurant ID found, show error
      if (!restaurantId) {
        toast.error("Restaurant information missing. Please add items from a restaurant page.");
        setLoading(false);
        return;
      }

      const requestData = {
        cartItems: cart.map(item => ({
          menuId: item._id,
          name: item.name,
          image: item.image || "https://via.placeholder.com/150",
          price: item.price,
          quantity: item.quantity,
        })),
        deliveryDetails,
        restaurantId,
        totalAmount,
      };

      console.log("Sending request data:", requestData);
      console.log("Making request to:", "/api/v1/order/cash-on-delivery");

      const response = await axios.post(
        "/api/v1/order/cash-on-delivery",
        requestData,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true,
        }
      );
      
      console.log("Response received:", response.data);

      if (response.data.success) {
        setOrderId(response.data.orderId);
        setShowSuccess(true);
        clearCart();
        localStorage.removeItem('selectedRestaurantId');
        
        // Show success animation for 2 seconds then redirect
        setTimeout(() => {
          navigate("/orders");
        }, 2000);
      } else {
        toast.error(response.data.message || "Failed to place order");
      }
    } catch (error: any) {
      console.error("Order placement error:", error);
      console.error("Error response:", error.response);
      console.error("Error data:", error.response?.data);
      
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.response?.status === 401) {
        toast.error("Please login to place order");
        navigate("/login");
      } else if (error.response?.status === 404) {
        toast.error("Restaurant not found. Please try again.");
      } else if (error.response?.status === 400) {
        toast.error(error.response.data.message || "Invalid order data. Please check all fields.");
      } else if (error.message) {
        toast.error(`Error: ${error.message}`);
      } else {
        toast.error("Failed to place order. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-warm animate-in">
        <div className="text-center p-8 rounded-2xl glass border warm-shadow max-w-md mx-4 food-glow">
          <div className="animate-bounce mb-6">
            <div className="w-24 h-24 mx-auto rounded-full gradient-orange-yellow flex items-center justify-center shadow-lg">
              <div className="text-4xl">🎉</div>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gradient-orange mb-4">
            🎉 Order Placed Successfully!
          </h1>
          <div className="space-y-3 mb-6">
            <p className="text-foreground/80 text-lg">
              Your order <span className="font-semibold text-orange-600 dark:text-orange-400">#{orderId}</span> has been placed successfully.
            </p>
            <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-700 warm-shadow">
              <p className="text-foreground font-medium flex items-center justify-center gap-2">
                💰 Payment: <span className="text-orange-600 dark:text-orange-400 font-bold text-lg">₹{totalAmount}</span> on delivery
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-foreground/70">
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
            <span>Redirecting to orders...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-warm flex items-center justify-center p-4">
      <div className="glass warm-shadow rounded-2xl p-8 w-full max-w-2xl border border-orange-200 dark:border-orange-700">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full gradient-orange-yellow flex items-center justify-center">
            <div className="text-2xl">🍽️</div>
          </div>
          <h1 className="text-3xl font-bold text-gradient-orange mb-2">
            💰 Cash on Delivery
          </h1>
          <p className="text-foreground/70">
            Review your order and place it ✨
          </p>
        </div>

        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-6 border border-orange-200 dark:border-orange-700">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              🛒 Order Summary
            </h2>
            <div className="space-y-3">
              {cart.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-2 border-b border-orange-200/50 dark:border-orange-700/50 last:border-b-0">
                  <div className="flex items-center gap-3">
                    <img 
                      src={item.image || "https://via.placeholder.com/50"} 
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div>
                      <h3 className="font-semibold text-foreground">{item.name}</h3>
                      <p className="text-sm text-foreground/70">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-orange-600 dark:text-orange-400">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-orange-200 dark:border-orange-700">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-foreground">Total Amount:</span>
                <span className="text-2xl font-bold text-orange-600 dark:text-orange-400">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="bg-orange-50 dark:bg-orange-900/30 rounded-xl p-6 border border-orange-200 dark:border-orange-700">
            <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              🚚 Delivery Information
            </h3>
            <div className="space-y-2 text-foreground/80">
              <p><span className="font-semibold">Name:</span> {user?.fullname || "Not provided"}</p>
              <p><span className="font-semibold">Email:</span> {user?.email || "Not provided"}</p>
              <p><span className="font-semibold">Address:</span> {user?.address || "Not provided"}</p>
              <p><span className="font-semibold">City:</span> {user?.city || "Not provided"}</p>
            </div>
            {(!user?.fullname || !user?.email || !user?.address || !user?.city) && (
              <div className="mt-3 p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg border border-yellow-300 dark:border-yellow-700">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  ⚠️ Please complete your profile information before placing the order.
                </p>
              </div>
            )}
          </div>

          <Button
            onClick={() => {
              console.log("Button clicked - calling handlePlaceOrder");
              handlePlaceOrder();
            }}
            disabled={loading}
            className="btn-primary w-full py-4 rounded-xl text-lg font-bold transition-all duration-300 hover:scale-105 active:scale-95"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                🍽️ Placing Your Delicious Order...
              </>
            ) : (
              "🛒 Place Order ✨"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CashOnDeliveryPage;
