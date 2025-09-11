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

interface RestaurantOwner {
  _id: string;
  fullname: string;
  email: string;
  contact: number;
  createdAt: string;
  restaurants?: Array<{
    restaurantName: string;
    city: string;
  }>;
}

const ManageRestaurantOwners = () => {
  const navigate = useNavigate();
  const [owners, setOwners] = useState<RestaurantOwner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurantOwners();
  }, []);

  const fetchRestaurantOwners = async () => {
    try {
      const response = await axios.get("/api/v1/admin/restaurant-owners", {
        withCredentials: true,
      });
      
      if (response.data.success) {
        setOwners(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching restaurant owners:", error);
      toast.error("Failed to fetch restaurant owners");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this restaurant owner?")) return;

    try {
      const response = await axios.delete(`/api/v1/admin/restaurant-owners/${id}`, {
        withCredentials: true,
      });

      if (response.data.success) {
        toast.success("Restaurant owner deleted successfully");
        fetchRestaurantOwners();
      }
    } catch (error) {
      toast.error("Failed to delete restaurant owner");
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
          <h1 className="text-3xl font-bold text-gray-900">Restaurant Owners</h1>
          <p className="text-gray-600 mt-2">Manage all restaurant owners in the system</p>
        </div>
        <Button
          onClick={() => navigate("/admin/add-restaurant-owner")}
          className="bg-orange-500 hover:bg-orange-600"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add New Owner
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Restaurant Owners List</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Restaurant</TableHead>
                <TableHead>Joined Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {owners.map((owner) => (
                <TableRow key={owner._id}>
                  <TableCell className="font-medium">{owner.fullname}</TableCell>
                  <TableCell>{owner.email}</TableCell>
                  <TableCell>{owner.contact}</TableCell>
                  <TableCell>
                    {owner.restaurants && owner.restaurants.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        {owner.restaurants.map((restaurant, index) => (
                          <Badge key={index} variant="outline">
                            {restaurant.restaurantName}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <Badge variant="secondary">No Restaurant</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(owner.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/admin/restaurant-owners/${owner._id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/admin/edit-restaurant-owner/${owner._id}`)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(owner._id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManageRestaurantOwners;
