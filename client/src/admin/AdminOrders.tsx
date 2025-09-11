import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import axios from "axios";

interface Order {
  _id: string;
  user: {
    _id: string;
    fullname: string;
    email: string;
  };
  restaurant: {
    _id: string;
    restaurantName: string;
    city: string;
  };
  deliveryDetails: {
    name: string;
    email: string;
    address: string;
    city: string;
  };
  cartItems: Array<{
    name: string;
    price: number;
    quantity: number;
  }>;
  totalAmount: number;
  status: "pending" | "confirmed" | "preparing" | "ready" | "outfordelivery" | "delivered";
  paymentMethod: "razorpay" | "cash_on_delivery";
  isPaid: boolean;
  createdAt: string;
  updatedAt: string;
}

const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/v1/order/all", {
        withCredentials: true,
      });

      if (response.data.success) {
        setOrders(response.data.orders);
      } else {
        console.error("API returned success: false:", response.data);
        toast.error(response.data.message || "Failed to fetch orders");
      }
    } catch (error: any) {
      console.error("Error fetching orders:", error);

      if (error.response?.status === 401) {
        toast.error("Please login to access this page");
      } else if (error.response?.status === 403) {
        toast.error("Access denied. Admin role required.");
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to fetch orders");
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "confirmed":
        return "bg-blue-100 text-blue-800";
      case "preparing":
        return "bg-orange-100 text-orange-800";
      case "ready":
        return "bg-purple-100 text-purple-800";
      case "outfordelivery":
        return "bg-indigo-100 text-indigo-800";
      case "delivered":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredOrders = filterStatus === "all"
    ? orders
    : orders.filter(order => order.status === filterStatus);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">All Orders</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            View and manage all orders across all restaurants
            {orders.length > 0 && ` (${orders.length} orders found)`}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
            <option value="outfordelivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
          </select>
          <Button onClick={fetchOrders} variant="outline">
            Refresh
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Orders ({filteredOrders.length} of {orders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg font-medium">No orders found</p>
              <p className="text-sm">There are no orders in the system yet.</p>
              <p className="text-xs text-gray-400 mt-2">
                Orders will appear here once customers place orders.
              </p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No orders found with the selected filter.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Restaurant</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell>
                      <div className="font-mono text-sm">
                        #{order._id.slice(-8)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{order.deliveryDetails.name}</div>
                        <div className="text-sm text-gray-500">{order.deliveryDetails.email}</div>
                        <div className="text-sm text-gray-500">{order.deliveryDetails.city}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {order.restaurant?.restaurantName || 
                           (typeof order.restaurant === 'string' ? order.restaurant : 'Unknown Restaurant')}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.restaurant?.city || 'Unknown City'}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {order.cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0)} items
                        <div className="text-gray-500">
                          {order.cartItems.slice(0, 2).map(item => `${item.name} x${item.quantity}`).join(", ")}
                          {order.cartItems.length > 2 && "..."}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-green-600">
                        ₹{(order.totalAmount / 100).toFixed(2)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(order.status)}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <Badge variant={order.isPaid ? "default" : "secondary"}>
                          {order.isPaid ? "Paid" : "Unpaid"}
                        </Badge>
                        <div className="text-xs text-gray-500 mt-1">
                          {order.paymentMethod === "cash_on_delivery" ? "Cash on Delivery" : "Online"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{new Date(order.createdAt).toLocaleDateString()}</div>
                        <div className="text-gray-500">
                          {new Date(order.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOrders;
