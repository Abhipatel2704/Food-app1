import type { MenuItem } from "@/types/restaurantType";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter } from "./ui/card";
import { useCartStore } from "@/store/useCartStore";
import { useRestaurantContext } from "@/context/RestaurantContext";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Star, Clock } from "lucide-react";

function AvailableMenu({ menus }: { menus: MenuItem[] }) {
  const { addToCart } = useCartStore();
  const { setCurrentRestaurantId } = useRestaurantContext();
  const navigate = useNavigate();
  const { id } = useParams();

  const handleAddToCart = (menu: MenuItem) => {
    // Ensure we have a valid restaurant ID
    if (!id) {
      console.error("No restaurant ID found in URL params");
      return;
    }

    // Validate restaurant ID format
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      console.error("Invalid restaurant ID format:", id);
      return;
    }

    // Add restaurantId to the menu item
    const menuWithRestaurant = {
      ...menu,
      restaurantId: id
    };
    
    console.log("Adding to cart with restaurantId:", id);
    console.log("Menu with restaurant:", menuWithRestaurant);
    
    // Store restaurant ID in context and storage
    setCurrentRestaurantId(id);
    
    addToCart(menuWithRestaurant);
    navigate("/cart");
  };

  return (
    <div className="py-8 px-4">
      <motion.div 
        className="text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-4xl font-bold text-gradient-orange mb-4">🍽️ Our Delicious Menu</h1>
        <p className="text-xl text-muted-foreground">Freshly prepared with love, delivered with care</p>
      </motion.div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {menus ? (
          menus.map((menu: MenuItem, index) => (
            <motion.div
              key={menu._id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="group"
            >
              <Card className="card-food overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 group-hover:border-orange-200">
                <div className="relative overflow-hidden">
                  <img
                    src={menu.image || "https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"}
                    alt={menu.name}
                    className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  {/* Rating Badge */}
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                    <span className="text-xs font-semibold text-foreground">4.{Math.floor(Math.random() * 3) + 6}</span>
                  </div>
                  
                  {/* Prep Time Badge */}
                  <div className="absolute top-3 left-3 bg-orange-500 text-white px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Clock className="w-3 h-3" />
                    <span className="text-xs font-medium">{15 + Math.floor(Math.random() * 15)} min</span>
                  </div>
                </div>
                
                <CardContent className="p-6 space-y-4">
                  <div>
                    <h2 className="text-xl font-bold text-foreground mb-2 group-hover:text-orange-600 transition-colors duration-300">
                      {menu.name}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                      {menu.description || "A delicious dish prepared with fresh ingredients and authentic flavors."}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-gradient-orange">₹{menu.price}</span>
                      <span className="text-sm text-muted-foreground line-through">₹{Math.floor(menu.price * 1.2)}</span>
                    </div>
                    <div className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                      {Math.floor(Math.random() * 30) + 10}% OFF
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter className="p-6 pt-0">
                  <Button
                    onClick={() => handleAddToCart(menu)}
                    className="w-full btn-primary group-hover:shadow-lg flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add to Cart 🛒
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))
        ) : (
          <motion.div 
            className="col-span-full text-center py-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-2xl font-bold text-muted-foreground mb-2">No menus available</h3>
            <p className="text-muted-foreground">Check back later for delicious options!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default AvailableMenu;
