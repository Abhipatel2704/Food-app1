import { useEffect } from "react";
import { useOrderStore } from "@/store/useOrderStore";

const OrderHistory = () => {
  const { orders, loading, getOrderDetails } = useOrderStore();

  useEffect(() => {
    getOrderDetails();
  }, [getOrderDetails]);

  return (
    <div className="max-w-4xl mx-auto my-10 p-4 bg-white dark:bg-gray-900 rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold mb-6">Your Orders</h1>
      {loading && <div>Loading your orders...</div>}
      {!loading && orders.length === 0 && <div>No orders found.</div>}
      {!loading && orders.length > 0 && (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="border rounded-lg p-4 shadow">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold">Order ID: {order._id}</div>
                  <div className="font-medium text-blue-600">Restaurant: {order.restaurant?.restaurantName || 'Unknown Restaurant'}</div>
                  <div>Status: <span className="font-bold text-orange-600">{order.status}</span></div>
                  <div>Total: ₹{order.totalAmount / 100}</div>
                </div>
                <div>
                  <div className="font-semibold">Delivery: {order.deliveryDetails.name}</div>
                  <div>{order.deliveryDetails.address}</div>
                  {order.restaurant?.city && <div className="text-sm text-gray-600">From: {order.restaurant.city}</div>}
                </div>
              </div>
              <div className="mt-2">
                <div className="font-semibold">Items:</div>
                <ul className="ml-4 list-disc">
                  {order.cartItems.map((item, idx) => (
                    <li key={idx}>
                      {item.name} x {item.quantity} (₹{item.price})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory; 