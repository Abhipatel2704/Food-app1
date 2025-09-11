import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Textarea is not used, remove it
import { PlusCircle, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

interface FormData {
  fullname: string;
  email: string;
  password: string;
  contact: string;
  restaurantName: string;
  city: string;
  country: string;
  deliveryTime: string;
  cuisines: string;
  imageUrl: string;
}

const AddRestaurantOwner = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    fullname: "",
    email: "",
    password: "",
    contact: "",
    restaurantName: "",
    city: "",
    country: "",
    deliveryTime: "",
    cuisines: "",
    imageUrl: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post("/api/v1/admin/restaurant-owners", {
        ...formData,
        contact: parseInt(formData.contact),
        deliveryTime: parseInt(formData.deliveryTime),
        cuisines: formData.cuisines.split(",").map(c => c.trim()),
      }, {
        withCredentials: true,
      });

      if (response.data.success) {
        toast.success("Restaurant owner created successfully!");
        navigate("/admin/restaurant-owners");
      } else {
        toast.error(response.data.message || "Failed to create restaurant owner");
      }
    } catch (error: any) {
      console.error("Error creating restaurant owner:", error);
      toast.error(error.response?.data?.message || "Failed to create restaurant owner");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Restaurant Owner</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fullname">Full Name</Label>
                <Input
                  id="fullname"
                  name="fullname"
                  value={formData.fullname}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                />
              </div>
              
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter email"
                />
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter password"
                />
              </div>

              <div>
                <Label htmlFor="contact">Contact Number</Label>
                <Input
                  id="contact"
                  name="contact"
                  type="tel"
                  value={formData.contact}
                  onChange={handleChange}
                  required
                  placeholder="Enter contact number"
                />
              </div>

              <div>
                <Label htmlFor="restaurantName">Restaurant Name</Label>
                <Input
                  id="restaurantName"
                  name="restaurantName"
                  value={formData.restaurantName}
                  onChange={handleChange}
                  required
                  placeholder="Enter restaurant name"
                />
              </div>

              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="Enter city"
                />
              </div>

              <div>
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                  placeholder="Enter country"
                />
              </div>

              <div>
                <Label htmlFor="deliveryTime">Delivery Time (minutes)</Label>
                <Input
                  id="deliveryTime"
                  name="deliveryTime"
                  type="number"
                  value={formData.deliveryTime}
                  onChange={handleChange}
                  required
                  placeholder="Enter delivery time"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="cuisines">Cuisines (comma separated)</Label>
              <Input
                id="cuisines"
                name="cuisines"
                value={formData.cuisines}
                onChange={handleChange}
                required
                placeholder="e.g., Indian, Chinese, Italian"
              />
            </div>

            <div>
              <Label htmlFor="imageUrl">Restaurant Image URL</Label>
              <Input
                id="imageUrl"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleChange}
                required
                placeholder="Enter image URL"
              />
            </div>

            <div className="flex space-x-4">
              <Button
                type="submit"
                disabled={loading}
                className="bg-orange-500 hover:bg-orange-600"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Restaurant Owner
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/admin/restaurant-owners")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddRestaurantOwner;
