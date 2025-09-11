import { IndianRupee } from "lucide-react";
import { Separator } from "./ui/separator";
import { Link, useParams } from "react-router-dom";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import type { CartItem } from "@/types/cartType";
import axios from "axios";

const Success = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let timeoutId: any;
    const fetchOrder = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await axios.get(`/api/order/${orderId}`);
        setOrder(response.data.order);
      } catch (err) {
        setError("Order not found!");
      } finally {
        setLoading(false);
      }
    };
    if (orderId) {
      fetchOrder();
      // Add a timeout to stop loading after 10 seconds
      timeoutId = setTimeout(() => {
        setLoading(false);
        if (!order)
          setError("Order is taking too long. Please refresh the page.");
      }, 10000);
    }
    return () => clearTimeout(timeoutId);
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <h1 className="font-bold text-2xl text-gray-700 dark:text-gray-300">
          Loading your order...
        </h1>
      </div>
    );
  }
  //this
  if (error || !order)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <h1 className="font-bold text-2xl text-gray-700 dark:text-gray-300">
          {error || "Order not found!"}
        </h1>
      </div>
    );

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 px-4">
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 max-w-lg w-full">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
            Order Status:{" "}
            <span className="text-green-700">
              {order.status?.toUpperCase()}
            </span>
          </h1>
        </div>
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">
            Order Summary
          </h2>
          {/* Your Ordered Item Display here  */}
          {order.cartItems.map((item: CartItem, idx: number) => (
            <div className="mb-4" key={idx}>
              <div className="hover:bg-gray-50 flex justify-between items-center">
                <div className="flex items-center">
                  <img
                    src={item.image}
                    alt=""
                    className="w-14 h-14 rounded-md object-cover"
                  />
                  <h3 className="ml-4 text-gray-800 dark:text-gray-200 font-medium">
                    {item.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-gray-800 dark:text-gray-200 flex items-center">
                    <IndianRupee />
                    <span className="text-lg font-medium">{item.price}</span>
                  </div>
                </div>
              </div>
              <Separator className="my-4" />
            </div>
          ))}
          <div></div>
        </div>
        <Link to="/cart">
          <Button className="bg-orange-600 hover:bg-orange-800 w-full py-3 rounded-md shadow-lg">
            Continue Shopping
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default Success;
