import { Minus, Plus, Trash2, ShoppingBag, CreditCard, Banknote, Store } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { useCartStore } from "@/store/useCartStore";
import { useState, useMemo } from "react";
import CheckoutConfirmPage from "./CheckoutConfirmPage";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";
import type { CartItem } from "@/types/cartType";

const Cart = () => {
  const [open, setOpen] = useState<boolean>(false);
  const navigate = useNavigate();
  const {
    cart,
    decrementQuantity,
    incrementQuantity,
    clearCart,
    removeFromTheCart,
  } = useCartStore();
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

  let totalAmount = cart.reduce((acc, ele) => {
    return acc + ele.price * ele.quantity;
  }, 0);
  if (cart.length === 0) {
    return (
      <div className="min-h-screen gradient-warm flex items-center justify-center px-4">
        <motion.div 
          className="text-center max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-8xl mb-6 animate-bounce-slow">🛒</div>
          <h2 className="text-3xl font-bold text-gradient-orange mb-4">Your Cart is Empty!</h2>
          <p className="text-muted-foreground text-lg mb-8">Looks like you haven't added any delicious items to your cart yet.</p>
          <Button 
            onClick={() => navigate('/')}
            className="btn-primary px-8 py-4 text-lg"
          >
            🍽️ Start Ordering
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
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold text-gradient-orange mb-2">🛒 Your Cart</h1>
          <p className="text-muted-foreground text-lg">Review your delicious selections</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <motion.div 
              className="card-food border-0 shadow-lg"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="flex justify-between items-center p-6 border-b border-border">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <ShoppingBag className="w-6 h-6 text-primary" />
                  Order Items ({cart.length})
                </h2>
                <Button
                  variant="ghost"
                  onClick={clearCart}
                  className="text-red-500 hover:text-red-600 hover:bg-accent flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All
                </Button>
              </div>
              
              <div className="space-y-6">
                {Object.entries(groupedCart).map(([restaurantId, items], groupIndex) => {
                  const restaurantTotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
                  
                  return (
                    <motion.div 
                      key={restaurantId}
                      className="border border-border rounded-lg overflow-hidden"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: groupIndex * 0.1 }}
                    >
                      {/* Restaurant Header */}
                      <div className="bg-muted p-4 border-b border-border">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Store className="w-5 h-5 text-primary" />
                            <h3 className="font-semibold text-lg text-foreground">
                              Restaurant Order #{groupIndex + 1}
                            </h3>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">{items.length} items</p>
                            <p className="text-lg font-bold text-gradient-orange">₹{restaurantTotal}</p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Restaurant Items */}
                      <div className="divide-y divide-border">
                        {items.map((item: CartItem, index) => (
                          <motion.div 
                            key={item._id} 
                            className="p-6 hover:bg-accent transition-colors"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: index * 0.1 }}
                          >
                            <div className="flex items-center gap-4">
                              <div className="relative">
                                <Avatar className="w-16 h-16 border-2 border-border">
                                  <AvatarImage src={item.image || "https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"} />
                                  <AvatarFallback className="bg-muted text-foreground font-semibold">🍽️</AvatarFallback>
                                </Avatar>
                              </div>
                              
                              <div className="flex-1">
                                <h3 className="font-semibold text-lg text-foreground mb-1">{item.name}</h3>
                                <p className="text-2xl font-bold text-gradient-orange">₹{item.price}</p>
                              </div>
                              
                              <div className="flex items-center gap-4">
                                {/* Quantity Controls */}
                                <div className="flex items-center bg-muted rounded-full border-2 border-border shadow-sm">
                                  <Button
                                    onClick={() => decrementQuantity(item._id)}
                                    size="icon"
                                    variant="ghost"
                                    className="h-10 w-10 rounded-full hover:bg-accent text-primary"
                                  >
                                    <Minus className="h-4 w-4" />
                                  </Button>
                                  <div className="px-4 py-2 font-bold text-foreground min-w-[3rem] text-center">
                                    {item.quantity}
                                  </div>
                                  <Button
                                    onClick={() => incrementQuantity(item._id)}
                                    size="icon"
                                    variant="ghost"
                                    className="h-10 w-10 rounded-full hover:bg-accent text-primary"
                                  >
                                    <Plus className="h-4 w-4" />
                                  </Button>
                                </div>
                                
                                {/* Item Total */}
                                <div className="text-right min-w-[100px]">
                                  <p className="text-2xl font-bold text-gradient-orange">₹{item.price * item.quantity}</p>
                                </div>
                                
                                {/* Remove Button */}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="text-red-500 hover:text-red-600 hover:bg-accent h-10 w-10 rounded-full"
                                  onClick={() => removeFromTheCart(item._id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
          
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div 
              className="sticky top-24"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <div className="card-food border-0 shadow-lg">
                <div className="p-6 border-b border-border">
                  <h3 className="text-2xl font-bold text-foreground">Order Summary</h3>
                </div>
                
                <div className="p-6 space-y-4">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal ({cart.length} items)</span>
                    <span>₹{totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery Fee</span>
                    <span className="text-primary font-medium">FREE</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Taxes & Fees</span>
                    <span>₹{Math.floor(totalAmount * 0.05)}</span>
                  </div>
                  <div className="border-t border-border pt-4">
                    <div className="flex justify-between text-2xl font-bold">
                      <span className="text-foreground">Total</span>
                      <span className="text-gradient-orange">₹{totalAmount + Math.floor(totalAmount * 0.05)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 pt-0 space-y-3">
                  <Button
                    onClick={() => setOpen(true)}
                    className="w-full btn-primary flex items-center gap-2 py-4 text-lg"
                  >
                    <CreditCard className="w-5 h-5" />
                    Proceed to Checkout
                  </Button>
                  <Button
                    onClick={() => {
                      // For multiple restaurants, we'll need to handle each order separately
                      const restaurantIds = Object.keys(groupedCart);
                      
                      if (restaurantIds.length === 1) {
                        // Single restaurant - proceed normally
                        const restaurantId = restaurantIds[0];
                        if (restaurantId && /^[0-9a-fA-F]{24}$/.test(restaurantId)) {
                          console.log("Navigating to cash-on-delivery with restaurantId:", restaurantId);
                          navigate(`/cash-on-delivery?restaurantId=${restaurantId}`);
                        } else {
                          toast.error("Invalid restaurant information.");
                        }
                      } else if (restaurantIds.length > 1) {
                        // Multiple restaurants - show message to user
                        toast.info(`You have items from ${restaurantIds.length} restaurants. Each will be processed as a separate order.`);
                        // Navigate to a multi-restaurant checkout page (to be implemented)
                        navigate('/multi-restaurant-checkout');
                      } else {
                        toast.error("No valid restaurant information found.");
                      }
                    }}
                    variant="outline"
                    className="w-full flex items-center gap-2 py-4 text-lg"
                  >
                    <Banknote className="w-5 h-5" />
                    Cash on Delivery
                  </Button>
                  
                  {Object.keys(groupedCart).length > 1 && (
                    <div className="text-sm text-center text-muted-foreground bg-muted p-3 rounded-lg">
                      <Store className="w-4 h-4 inline mr-1" />
                      You have items from {Object.keys(groupedCart).length} different restaurants.
                      <br />Each will be processed as a separate order.
                    </div>
                  )}
                </div>
              </div>
              
              {/* Delivery Info */}
              <div className="mt-6 card-food border-0 shadow-lg p-6">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  🚚 Delivery Info
                </h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Estimated delivery: 25-35 minutes</p>
                  <p>• Free delivery on orders above ₹299</p>
                  <p>• Contact-free delivery available</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        
        <CheckoutConfirmPage open={open} setOpen={setOpen} />
      </div>
    </div>
  );
};
export default Cart;
