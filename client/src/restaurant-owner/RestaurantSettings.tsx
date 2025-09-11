import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface Restaurant {
  _id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  contact: string;
  email: string;
  image: string;
  openingHours: string;
  cuisine: string;
}

export default function RestaurantSettings() {
  const [restaurant, setRestaurant] = useState<Restaurant>({
    _id: "",
    name: "",
    description: "",
    address: "",
    city: "",
    country: "",
    contact: "",
    email: "",
    image: "",
    openingHours: "",
    cuisine: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRestaurantDetails();
  }, []);

  const fetchRestaurantDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/v1/restaurant", {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success && data.restaurant) {
        // Map the backend fields to frontend fields
        setRestaurant({
          _id: data.restaurant._id || "",
          name: data.restaurant.restaurantName || "",
          description: data.restaurant.description || "",
          address: data.restaurant.address || "",
          city: data.restaurant.city || "",
          country: data.restaurant.country || "",
          contact: data.restaurant.contact || "",
          email: data.restaurant.email || "",
          image: data.restaurant.imageUrl || "",
          openingHours: data.restaurant.openingHours || "",
          cuisine: Array.isArray(data.restaurant.cuisines) ? data.restaurant.cuisines.join(", ") : data.restaurant.cuisines || "",
        });
      } else {
        toast.error(data.message || "Failed to fetch restaurant details");
      }
    } catch (error) {
      console.error("Error fetching restaurant details:", error);
      toast.error("Failed to fetch restaurant details");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      // Map frontend fields to backend expected format
      const updateData = {
        restaurantName: restaurant.name,
        city: restaurant.city,
        country: restaurant.country,
        deliveryTime: "30-45 mins", // Default value
        cuisines: restaurant.cuisine.split(",").map(c => c.trim()),
        description: restaurant.description,
        address: restaurant.address,
        contact: restaurant.contact,
        email: restaurant.email,
        openingHours: restaurant.openingHours,
      };

      const response = await fetch("/api/v1/restaurant", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(updateData),
      });
      const data = await response.json();
      if (data.success) {
        toast.success("Restaurant details updated successfully");
        // Refresh the data
        fetchRestaurantDetails();
      } else {
        toast.error(data.message || "Failed to update restaurant details");
      }
    } catch (error) {
      console.error("Error updating restaurant details:", error);
      toast.error("Failed to update restaurant details");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setRestaurant(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-2"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading restaurant details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Restaurant Settings
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>Update Restaurant Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name">Restaurant Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={restaurant.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={restaurant.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="contact">Contact Number</Label>
                <Input
                  id="contact"
                  name="contact"
                  type="tel"
                  value={restaurant.contact}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="cuisine">Cuisine Type</Label>
                <Input
                  id="cuisine"
                  name="cuisine"
                  value={restaurant.cuisine}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  name="address"
                  value={restaurant.address}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  value={restaurant.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  name="country"
                  value={restaurant.country}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={restaurant.description}
                  onChange={handleChange}
                  rows={4}
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="openingHours">Opening Hours</Label>
                <Input
                  id="openingHours"
                  name="openingHours"
                  value={restaurant.openingHours}
                  onChange={handleChange}
                  placeholder="e.g., Mon-Sun: 9:00 AM - 10:00 PM"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="image">Restaurant Image URL</Label>
                <Input
                  id="image"
                  name="image"
                  value={restaurant.image}
                  onChange={handleChange}
                  placeholder="https://example.com/restaurant-image.jpg"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
