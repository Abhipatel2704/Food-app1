import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface OwnerForm {
  fullname: string;
  email: string;
  contact: string;
  password?: string;
}

const EditRestaurantOwner = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<OwnerForm>({ fullname: "", email: "", contact: "" });

  useEffect(() => {
    const fetchOwner = async () => {
      try {
        const res = await axios.get(`/api/v1/admin/restaurant-owners/${id}`, {
          withCredentials: true,
        });
        if (res.data.success) {
          const o = res.data.data;
          setForm({ fullname: o.fullname || "", email: o.email || "", contact: String(o.contact ?? "") });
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

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: any = {
        fullname: form.fullname,
        email: form.email,
        contact: parseInt(form.contact as any, 10),
      };
      if (form.password && form.password.trim().length > 0) {
        payload.password = form.password;
      }
      const res = await axios.put(`/api/v1/admin/restaurant-owners/${id}`, payload, {
        withCredentials: true,
      });
      if (res.data.success) {
        toast.success("Owner updated successfully");
        navigate(`/admin/restaurant-owners/${id}`);
      } else {
        toast.error(res.data.message || "Failed to update owner");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update owner");
    } finally {
      setSaving(false);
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
    <div className="max-w-3xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Edit Restaurant Owner</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fullname">Full Name</Label>
                <Input id="fullname" name="fullname" value={form.fullname} onChange={onChange} required />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" value={form.email} onChange={onChange} required />
              </div>
              <div>
                <Label htmlFor="contact">Contact</Label>
                <Input id="contact" name="contact" type="tel" value={form.contact} onChange={onChange} required />
              </div>
              <div>
                <Label htmlFor="password">Password (optional)</Label>
                <Input id="password" name="password" type="password" value={form.password || ""} onChange={onChange} />
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
              <Button type="submit" disabled={saving} className="bg-orange-500 hover:bg-orange-600">
                {saving ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>) : "Save Changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditRestaurantOwner;
