import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Edit, Trash2, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import axios from "axios";

interface Restaurant {
  _id: string;
  restaurantName: string;
  city: string;
  country: string;
  deliveryTime: number;
  cuisines: string[];
  imageUrl: string;
  totalEarnings: number;
  createdAt: string;
  user: {
    _id: string;
    fullname: string;
    email: string;
  };
}

const ManageRestaurants = () => {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      console.log("Fetching restaurants from:", "/api/v1/admin/restaurants");
      const response = await axios.get("/api/v1/admin/restaurants", {
        withCredentials: true,
      });
      
      console.log("Restaurants response:", response.data);
      
      if (response.data.success) {
        setRestaurants(response.data.data);
      } else {
        console.error("API returned success: false:", response.data);
        toast.error(response.data.message || "Failed to fetch restaurants");
      }
    } catch (error: any) {
      console.error("Error fetching restaurants:", error);
      console.error("Error response:", error.response);
      console.error("Error data:", error.response?.data);
      
      if (error.response?.status === 401) {
        toast.error("Please login to access this page");
        // Redirect to login if not authenticated
        navigate("/login");
      } else if (error.response?.status === 403) {
        toast.error("Access denied. Admin role required.");
        // Redirect to home if not admin
        navigate("/");
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Failed to fetch restaurants");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this restaurant?")) return;

    try {
      const response = await axios.delete(`/api/v1/admin/restaurants/${id}`, {
        withCredentials: true,
      });

      if (response.data.success) {
        toast.success("Restaurant deleted successfully");
        fetchRestaurants();
      }
    } catch (error) {
      toast.error("Failed to delete restaurant");
    }
  };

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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Restaurants</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Manage all restaurants in the system</p>
        </div>
        <Button
          onClick={() => navigate("/admin/add-restaurant")}
          className="bg-orange-500 hover:bg-orange-600"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add New Restaurant
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Restaurants</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Restaurant</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Cuisines</TableHead>
                <TableHead>Delivery Time</TableHead>
                <TableHead>Earnings</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {restaurants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <div className="text-gray-500">
                      <p className="text-lg font-medium">No restaurants found</p>
                      <p className="text-sm">There are no restaurants in the system yet.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                restaurants.map((restaurant) => (
                  <TableRow key={restaurant._id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <img
                          src={restaurant.imageUrl || "https://via.placeholder.com/50"}
                          alt={restaurant.restaurantName || "Restaurant"}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <div className="font-medium">{restaurant.restaurantName || "Unnamed Restaurant"}</div>
                          <div className="text-sm text-gray-500">
                            Created: {restaurant.createdAt ? new Date(restaurant.createdAt).toLocaleDateString() : "Unknown"}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{restaurant.user?.fullname || "Unknown Owner"}</div>
                        <div className="text-sm text-gray-500">{restaurant.user?.email || "No email"}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{restaurant.city || "Unknown City"}</div>
                        <div className="text-sm text-gray-500">{restaurant.country || "Unknown Country"}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {restaurant.cuisines && restaurant.cuisines.length > 0 ? (
                          restaurant.cuisines.map((cuisine, index) => (
                            <Badge key={index} variant="secondary">
                              {cuisine}
                            </Badge>
                          ))
                        ) : (
                          <Badge variant="outline">No cuisines</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{restaurant.deliveryTime || 0} min</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-green-600">
                        ₹{restaurant.totalEarnings || 0}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/admin/restaurant/${restaurant._id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/admin/restaurant/edit/${restaurant._id}`)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(restaurant._id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManageRestaurants;
