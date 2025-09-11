import {
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Label } from "@radix-ui/react-label";
import { Input } from "./ui/input";
import { Loader2 } from "lucide-react";
import { useUserStore } from "@/store/useUserStore";
import type { CheckoutSessionRequest } from "@/types/orderType";
import { useCartStore } from "@/store/useCartStore";
import { useRestaurantStore } from "@/store/useRestaurantStore";
import { useOrderStore } from "@/store/useOrderStore";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Add Razorpay type to window
declare global {
  interface Window {
    Razorpay: any;
  }
}

// Helper to load Razorpay script
async function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

const CheckoutConfirmPage = ({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  const { user } = useUserStore();
  const [input, setInput] = useState({
    name: user?.fullname || "",
    email: user?.email || "",
    contact: user?.contact.toString() || "",
    address: user?.address || "",
    city: user?.city || "",
    country: user?.country || "",
  });
  const { cart, clearCart } = useCartStore();
  const { restaurant } = useRestaurantStore();
  const { createCheckoutSession, loading } = useOrderStore();
  const navigate = useNavigate();
  const changeEventHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInput({ ...input, [name]: value });
  };

  // Razorpay payment handler
  const handleRazorpayPayment = async () => {
    // Load Razorpay script first
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      alert('Failed to load Razorpay. Please check your internet connection.');
      return;
    }
    try {
      const checkoutData: CheckoutSessionRequest = {
        cartItems: cart.map((cartItem) => ({
          menuId: cartItem._id,
          name: cartItem.name,
          image: cartItem.image,
          price: cartItem.price.toString(),
          quantity: cartItem.quantity.toString(),
        })),
        deliveryDetails: input,
        restaurantId: restaurant?._id as string,
      };

      console.log("About to send payment request", checkoutData);

      const token = localStorage.getItem("token"); // or get it from your auth store

      try {
        const response = await axios.post(
          "/api/order/checkout/create-checkout-session",
          checkoutData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true, // if your backend uses cookies
          }
        );
        console.log("Payment request sent, response:", response);

        const { razorpayOrderId, amount, currency, key, orderId } = response.data;
        console.log('OrderId for redirect:', orderId); // Debug log

        const options = {
          key,
          amount: amount.toString(),
          currency,
          name: "Food App",
          description: "Order Payment",
          order_id: razorpayOrderId,
          handler: function (response: any) {
            alert(
              "Payment successful! Payment ID: " + response.razorpay_payment_id
            );
            setOpen(false);
            clearCart(); // Clear the cart after successful payment
            // Redirect via success animation for 2 seconds
            navigate(`/order-success?next=/order/status/${orderId}`);
          },
          prefill: {
            name: input.name,
            email: input.email,
            contact: input.contact,
          },
          theme: {
            color: "#3399cc",
          },
        };

        // @ts-ignore
        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (error) {
        console.log("Axios error:", error);
        if (error instanceof Error) {
          alert("Error initiating payment: " + error.message);
        } else {
          alert("Error initiating payment: " + String(error));
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        alert("Error initiating payment: " + error.message);
      } else {
        alert("Error initiating payment: " + String(error));
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogTitle className="text-center">Review Your Order</DialogTitle>
        <DialogDescription>
          Double-check your delivery details and ensure everything is in order.
          When you are ready, hit confirm button to finalize your order
        </DialogDescription>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRazorpayPayment();
          }}
          className="md:grid grid-cols-2 gap-2 space-y-1 md:space-y-0"
        >
          <div>
            <Label>Fullname</Label>
            <Input
              type="text"
              name="name"
              value={input.name}
              onChange={changeEventHandler}
            />
          </div>
          <div>
            <Label>Email</Label>
            <Input
              disabled
              type="email"
              name="email"
              value={input.email}
              onChange={changeEventHandler}
            />
          </div>
          <div>
            <Label>Contact</Label>
            <Input
              type="text"
              name="contact"
              value={input.contact}
              onChange={changeEventHandler}
            />
          </div>
          <div>
            <Label>Address</Label>
            <Input
              type="text"
              name="address"
              value={input.address}
              onChange={changeEventHandler}
            />
          </div>
          <div>
            <Label>City</Label>
            <Input
              type="text"
              name="city"
              value={input.city}
              onChange={changeEventHandler}
            />
          </div>
          <div>
            <Label>Country</Label>
            <Input
              type="text"
              name="country"
              value={input.country}
              onChange={changeEventHandler}
            />
          </div>
          <DialogFooter className="col-span-2 pt-5">
            {loading ? (
              <Button disabled className="bg-orange-500 hover:bg-orange-700">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait
              </Button>
            ) : (
              <Button
                className="bg-orange-500 hover:bg-orange-700"
                type="submit"
              >
                Continue To Payment
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CheckoutConfirmPage;
