import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface RestaurantSummary {
  restaurantName: string;
  city: string;
}

interface OwnerDetail {
  _id: string;
  fullname: string;
  email: string;
  contact: number;
  createdAt: string;
  restaurants?: RestaurantSummary[];
}

const RestaurantOwnerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [owner, setOwner] = useState<OwnerDetail | null>(null);

  useEffect(() => {
    const fetchOwner = async () => {
      try {
        const res = await axios.get(`/api/v1/admin/restaurant-owners/${id}`, {
          withCredentials: true,
        });
        if (res.data.success) {
          setOwner(res.data.data);
        } else {
          toast.error(res.data.message || "Failed to load owner");
        }
      } catch (err: any) {
        toast.error(err.response?.data?.message || "Failed to load owner");
      } finally {
        setLoading(false);
      }
    };
    fetchOwner();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  if (!owner) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Owner not found</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => navigate(-1)}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Owner Details</h1>
        <div className="space-x-2">
          <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
          <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => navigate(`/admin/edit-restaurant-owner/${owner._id}`)}>Edit</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{owner.fullname}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div><span className="font-medium">Email:</span> {owner.email}</div>
          <div><span className="font-medium">Contact:</span> {owner.contact}</div>
          <div><span className="font-medium">Joined:</span> {new Date(owner.createdAt).toLocaleString()}</div>
          <div className="mt-4">
            <div className="font-medium mb-2">Restaurants</div>
            {owner.restaurants && owner.restaurants.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {owner.restaurants.map((r, idx) => (
                  <Badge key={idx} variant="outline">{r.restaurantName} • {r.city}</Badge>
                ))}
              </div>
            ) : (
              <Badge variant="secondary">No Restaurant</Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RestaurantOwnerDetail;
