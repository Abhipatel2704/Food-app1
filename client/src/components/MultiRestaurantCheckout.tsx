import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Store, Banknote, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "./ui/button";
import { useCartStore } from "@/store/useCartStore";
import { useUserStore } from "@/store/useUserStore";
import { toast } from "sonner";
import type { CartItem } from "@/types/cartType";

const MultiRestaurantCheckout = () => {
  const navigate = useNavigate();
  const { cart, clearCart } = useCartStore();
  const { user } = useUserStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrders, setCompletedOrders] = useState<string[]>([]);

  // Use default delivery details from user profile
  const deliveryDetails = {
    name: user?.fullname || "Customer",
    email: user?.email || "customer@example.com",
    address: "Default Address",
    city: "Default City",
    phone: "1234567890",
  };

  // Group cart items by restaurant
  const groupedCart = useMemo(() => {
    const groups: { [restaurantId: string]: CartItem[] } = {};
    cart.forEach(item => {
      if (!groups[item.restaurantId]) {
        groups[item.restaurantId] = [];
      }
      groups[item.restaurantId].push(item);
    });
    return groups;
  }, [cart]);


  const processOrder = async (restaurantId: string, items: CartItem[]) => {
    const totalAmount = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const cartItems = items.map(item => ({
      menuId: item._id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image || ""
    }));

    try {
      const response = await fetch("/api/v1/order/cash-on-delivery", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          cartItems,
          deliveryDetails,
          restaurantId,
          totalAmount,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCompletedOrders(prev => [...prev, restaurantId]);
        toast.success(`Order placed successfully for ${data.restaurantName}!`);
        return true;
      } else {
        toast.error(`Failed to place order: ${data.message}`);
        return false;
      }
    } catch (error) {
      console.error("Order processing error:", error);
      toast.error("Failed to process order. Please try again.");
      return false;
    }
  };

  const handlePlaceAllOrders = async () => {
    setIsProcessing(true);
    const restaurantIds = Object.keys(groupedCart);
    let successCount = 0;

    for (const restaurantId of restaurantIds) {
      const items = groupedCart[restaurantId];
      const success = await processOrder(restaurantId, items);
      if (success) successCount++;
    }

    setIsProcessing(false);

    if (successCount === restaurantIds.length) {
      toast.success(`All ${successCount} orders placed successfully!`);
      clearCart();
      navigate("/order-success");
    } else if (successCount > 0) {
      toast.warning(`${successCount} out of ${restaurantIds.length} orders placed successfully.`);
    } else {
      toast.error("Failed to place any orders. Please try again.");
    }
  };

  if (Object.keys(groupedCart).length === 0) {
    return (
      <div className="min-h-screen gradient-warm flex items-center justify-center px-4">
        <motion.div 
          className="text-center max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-3xl font-bold text-gradient-orange mb-4">No Items Found</h2>
          <p className="text-muted-foreground mb-8">Your cart is empty.</p>
          <Button onClick={() => navigate('/')} className="btn-primary">
            Start Ordering
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-warm py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          className="flex items-center gap-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Button
            variant="ghost"
            onClick={() => navigate('/cart')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cart
          </Button>
          <div>
            <h1 className="text-4xl font-bold text-gradient-orange">Multi-Restaurant Checkout</h1>
            <p className="text-muted-foreground text-lg">Complete your orders from {Object.keys(groupedCart).length} restaurants</p>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-2">
            <motion.div 
              className="card-food border-0 shadow-lg mb-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="p-6 border-b border-orange-100">
                <h2 className="text-2xl font-bold text-foreground">Order Summary</h2>
              </div>
              
              <div className="p-6 space-y-6">
                {Object.entries(groupedCart).map(([restaurantId, items], index) => {
                  const restaurantTotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
                  const isCompleted = completedOrders.includes(restaurantId);
                  
                  return (
                    <div key={restaurantId} className={`border rounded-lg p-4 ${isCompleted ? 'bg-green-50 border-green-200' : 'border-orange-200'}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Store className="w-5 h-5 text-orange-600" />
                          <h3 className="font-semibold text-lg">Restaurant Order #{index + 1}</h3>
                          {isCompleted && <CheckCircle className="w-5 h-5 text-green-600" />}
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">{items.length} items</p>
                          <p className="text-lg font-bold text-gradient-orange">₹{restaurantTotal}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {items.map(item => (
                          <div key={item._id} className="flex justify-between items-center text-sm">
                            <span>{item.name} x {item.quantity}</span>
                            <span className="font-medium">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Order Info */}
            <motion.div 
              className="card-food border-0 shadow-lg"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="p-6 border-b border-orange-100">
                <h2 className="text-2xl font-bold text-foreground">Order Information</h2>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="bg-orange-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-foreground mb-2">Delivery Details</h3>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p><strong>Name:</strong> {deliveryDetails.name}</p>
                    <p><strong>Email:</strong> {deliveryDetails.email}</p>
                    <p><strong>Address:</strong> {deliveryDetails.address}</p>
                    <p><strong>City:</strong> {deliveryDetails.city}</p>
                    <p><strong>Phone:</strong> {deliveryDetails.phone}</p>
                  </div>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-foreground mb-2">📋 Order Processing</h3>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>• Each restaurant order will be processed separately</p>
                    <p>• Revenue will be added to respective restaurant owners</p>
                    <p>• You'll receive confirmation for each order</p>
                    <p>• Payment method: Cash on Delivery</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Payment Summary */}
          <div className="lg:col-span-1">
            <motion.div 
              className="sticky top-24"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="card-food border-0 shadow-lg">
                <div className="p-6 border-b border-orange-100">
                  <h3 className="text-2xl font-bold text-foreground">Payment Summary</h3>
                </div>
                
                <div className="p-6 space-y-4">
                  {Object.entries(groupedCart).map(([restaurantId, items], index) => {
                    const restaurantTotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
                    return (
                      <div key={restaurantId} className="flex justify-between">
                        <span>Restaurant #{index + 1}</span>
                        <span>₹{restaurantTotal}</span>
                      </div>
                    );
                  })}
                  
                  <div className="border-t border-orange-100 pt-4">
                    <div className="flex justify-between text-2xl font-bold">
                      <span className="text-foreground">Total</span>
                      <span className="text-gradient-orange">
                        ₹{Object.values(groupedCart).reduce((acc, items) => 
                          acc + items.reduce((sum, item) => sum + (item.price * item.quantity), 0), 0
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 pt-0">
                  <Button
                    onClick={handlePlaceAllOrders}
                    disabled={isProcessing}
                    className="w-full btn-primary flex items-center gap-2 py-4 text-lg"
                  >
                    <Banknote className="w-5 h-5" />
                    {isProcessing ? "Processing Orders..." : `Place All ${Object.keys(groupedCart).length} Orders`}
                  </Button>
                  
                  <div className="mt-4 text-sm text-center text-muted-foreground bg-orange-50 p-3 rounded-lg">
                    <Store className="w-4 h-4 inline mr-1" />
                    Each restaurant order will be processed separately.
                    <br />Revenue will be added to respective restaurant owners.
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultiRestaurantCheckout;
