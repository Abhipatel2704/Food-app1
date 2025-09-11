import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isAvailable: boolean;
}

export default function ManageMenus() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/v1/menu", {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setMenus(data.menus);
      } else {
        console.error("Failed to fetch menus:", data.message);
        toast.error(data.message || "Failed to fetch menus");
      }
    } catch (error) {
      console.error("Error fetching menus:", error);
      toast.error("Failed to fetch menus");
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async (menuId: string, isAvailable: boolean) => {
    try {
      const response = await fetch(`/api/v1/menu/${menuId}/availability`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ isAvailable }),
      });
      const data = await response.json();
      if (data.success) {
        setMenus(menus.map(menu => 
          menu._id === menuId ? { ...menu, isAvailable } : menu
        ));
        toast.success("Menu availability updated");
      }
    } catch (error) {
      console.error("Error updating availability:", error);
      toast.error("Failed to update availability");
    }
  };

  const deleteMenu = async (menuId: string) => {
    if (!confirm("Are you sure you want to delete this menu?")) return;
    
    try {
      const response = await fetch(`/api/v1/menu/${menuId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setMenus(menus.filter(menu => menu._id !== menuId));
        toast.success("Menu deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting menu:", error);
      toast.error("Failed to delete menu");
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manage Menus</h1>
        <Button asChild className="bg-orange-500 hover:bg-orange-600">
          <Link to="/restaurant-owner/menus/add">
            <Plus className="h-4 w-4 mr-2" />
            Add New Menu
          </Link>
        </Button>
      </div>

      {menus.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400 mb-4">No menus found</p>
            <Button asChild>
              <Link to="/restaurant-owner/menus/add">Add Your First Menu</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menus.map((menu) => (
                <TableRow key={menu._id}>
                  <TableCell>
                    <img 
                      src={menu.image} 
                      alt={menu.name} 
                      className="w-16 h-16 object-cover rounded"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{menu.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{menu.category}</Badge>
                  </TableCell>
                  <TableCell>${menu.price}</TableCell>
                  <TableCell>
                    <Button
                      variant={menu.isAvailable ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleAvailability(menu._id, !menu.isAvailable)}
                    >
                      {menu.isAvailable ? "Available" : "Unavailable"}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button asChild variant="ghost" size="sm">
                        <Link to={`/restaurant-owner/menus/edit/${menu._id}`}>
                          <Edit className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => deleteMenu(menu._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
