import type { CartState } from "@/types/cartType";
import type { MenuItem } from "@/types/restaurantType";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const useCartStore = create<CartState>()(persist((set) => ({
    cart: [],
    addToCart: (item: MenuItem) => {
        set((state) => {
            // Validate restaurant ID
            if (!item.restaurantId || typeof item.restaurantId !== 'string' || item.restaurantId.trim().length !== 24) {
                console.error("Cannot add item to cart without valid restaurantId:", item);
                console.error("Expected 24-character string, got:", typeof item.restaurantId, item.restaurantId);
                return state;
            }

            const validRestaurantId = item.restaurantId!; // We've already validated it exists

            // Allow items from multiple restaurants - no need to clear cart

            const existingItem = state.cart.find((cartItem) => cartItem._id === item._id);
            if (existingItem) {
                // Item already in cart - increment quantity and ensure restaurantId is preserved
                return {
                    cart: state.cart.map((cartItem) => 
                        cartItem._id === item._id 
                            ? { 
                                ...cartItem, 
                                quantity: cartItem.quantity + 1,
                                restaurantId: validRestaurantId
                            } 
                            : cartItem
                    )
                };
            } else {
                // Add new item to cart with restaurantId
                return {
                    cart: [...state.cart, { ...item, quantity: 1, restaurantId: validRestaurantId }]
                };
            }
        })
    },
    clearCart: () => {
        set({ cart: [] });
    },
    removeFromTheCart: (id: string) => {
        set((state) => ({
            cart: state.cart.filter((item) => item._id !== id)
        }))
    },
    incrementQuantity: (id: string) => {
        set((state) => ({
            cart: state.cart.map((item) => item._id === id ? { ...item, quantity: item.quantity + 1 } : item)
        }))
    },
    decrementQuantity: (id: string) => {
        set((state) => ({
            cart: state.cart.map((item) => item._id === id && item.quantity > 1 ? { ...item, quantity: item.quantity - 1 } : item)
        }))
    }
}),
    {
        name: 'cart-name',
        storage: createJSONStorage(() => localStorage)
    }
))