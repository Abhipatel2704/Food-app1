import { useState, type FormEvent, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface MenuFormData {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: File;
  imageUrl?: string;
}

export default function EditRestaurantMenu() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<MenuFormData>({
    _id: "",
    name: "",
    description: "",
    price: 0,
    category: "",
    imageUrl: "",
  });

  useEffect(() => {
    fetchMenu();
  }, [id]);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/v1/menu/${id}`, {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success && data.menu) {
        setFormData({
          _id: data.menu._id || "",
          name: data.menu.name || "",
          description: data.menu.description || "",
          price: data.menu.price || 0,
          category: data.menu.category || "",
          imageUrl: data.menu.image || "",
        });
      } else {
        toast.error(data.message || "Failed to fetch menu");
        navigate("/restaurant-owner/menus");
      }
    } catch (error) {
      console.error("Error fetching menu:", error);
      toast.error("Failed to fetch menu");
      navigate("/restaurant-owner/menus");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "price" ? Number(value) : value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("price", formData.price.toString());
      formDataToSend.append("category", formData.category);
      if (formData.image) {
        formDataToSend.append("image", formData.image);
      }

      const response = await fetch(`/api/v1/menu/${id}`, {
        method: "PUT",
        credentials: "include",
        body: formDataToSend,
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Menu updated successfully!");
        navigate("/restaurant-owner/menus");
      } else {
        toast.error(data.message || "Failed to update menu");
      }
    } catch (error) {
      console.error("Error updating menu:", error);
      toast.error("Failed to update menu");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-2"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading menu details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Edit Menu</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="name">Menu Name</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter menu name"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter menu description"
                required
              />
            </div>

            <div>
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                name="price"
                type="number"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter price"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Enter category"
                required
              />
            </div>

            <div>
              <Label htmlFor="image">Menu Image</Label>
              <Input
                id="image"
                name="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              {formData.imageUrl && (
                <img 
                  src={formData.imageUrl} 
                  alt="Current menu" 
                  className="w-32 h-32 object-cover rounded mt-2"
                />
              )}
            </div>

            <div className="flex gap-4">
              <Button 
                type="submit" 
                className="bg-orange-500 hover:bg-orange-600"
                disabled={saving || loading}
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Menu"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/restaurant-owner/menus")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
