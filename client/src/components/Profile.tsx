import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import { Loader2, Locate, Mail, MapPin, MapPinned, Plus } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Input } from "./ui/input";

import { Label } from "@radix-ui/react-label";
import { useUserStore } from "@/store/useUserStore";

const Profile = () => {
  const { user, updateProfile } = useUserStore();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [profileData, setProfileData] = useState({
    fullname: user?.fullname || "",
    email: user?.email || "",
    address: user?.address || "",
    city: user?.city || "",
    country: user?.country || "",
    profilePicture: user?.profilePicture || "",
  });
  const imageRef = useRef<HTMLInputElement | null>(null);
  const [selectedProfilePicture, setSelectedProfilePicture] = useState<string>(
    profileData.profilePicture || ""
  );
  const fileChangeHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setSelectedProfilePicture(result);
        setProfileData((prevData) => ({
          ...prevData,
          profilePicture: result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const changeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileData({
      ...profileData,
      [name]: value,
    });
  };

  const updateProfileHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      await updateProfile(profileData);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={updateProfileHandler}
      className="max-w-7xl mx-auto my-5 bg-card text-foreground rounded-xl shadow-lg p-8"
    >
      <div className="mx-10 flex items-center justify-between ">
        <div className="gap-4 flex items-center ">
          <Avatar className="bg-muted rounded-full relative md:w-35 md:h-35 w-30 h-30">
            <AvatarImage
              className="rounded-full md:w-35 md:h-35 w-30 h-30 object-cover"
              src={selectedProfilePicture}
            />
            <AvatarFallback className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              CN
            </AvatarFallback>
            <input
              ref={imageRef}
              accept="image/*"
              onChange={fileChangeHandler}
              type="file"
              className="hidden"
            />
            <div
              onClick={() => imageRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300 bg-foreground/50 rounded-full cursor-pointer"
            >
              <Plus className="text-white w-8 h-8" />
            </div>
          </Avatar>
          <Input
            type="text"
            name="fullname"
            value={profileData.fullname}
            onChange={changeHandler}
            className="flex-9 font-bold text-2xl outline-none border-none focus-visible:ring-transparent bg-transparent text-foreground"
          />
        </div>
      </div>
      <div className="grid md:grid-cols-4 md:gap-2 gap-1 my-8">
        <div className="flex items-center justify-center gap-4 rounded-sm p-1 bg-muted">
          <Mail className="text-muted-foreground" />
          <div className="w-full">
            <Label className="text-foreground">Email</Label>
            <input
              disabled
              type="email"
              name="email"
              className="w-full text-foreground bg-transparent focus-visible:ring-0 focus-visible:border-transparent outline-none border-none"
              value={profileData.email}
              onChange={changeHandler}
            />
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-sm p-1 bg-muted">
          <Locate className="text-muted-foreground" />
          <div className="w-full">
            <Label className="text-foreground">Address</Label>
            <input
              type="text"
              name="address"
              className="w-full text-foreground bg-transparent focus-visible:ring-0 focus-visible:border-transparent outline-none border-none"
              value={profileData.address}
              onChange={changeHandler}
            />
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-sm p-1 bg-muted">
          <MapPin className="text-muted-foreground" />
          <div className="w-full">
            <Label className="text-foreground">City</Label>
            <input
              type="text"
              name="city"
              className="w-full text-foreground bg-transparent focus-visible:ring-0 focus-visible:border-transparent outline-none border-none"
              value={profileData.city}
              onChange={changeHandler}
            />
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-sm p-1 bg-muted">
          <MapPinned className="text-muted-foreground" />
          <div className="w-full">
            <Label className="text-foreground">Country</Label>
            <input
              type="text"
              name="country"
              className="w-full text-foreground bg-transparent focus-visible:ring-0 focus-visible:border-transparent outline-none border-none"
              value={profileData.country}
              onChange={changeHandler}
            />
          </div>
        </div>
        <div className="flex text-center">
          {isLoading ? (
            <button
              className="gap-2 bg-orange-300 text-white py-2 px-4 rounded"
              disabled
            >
              <Loader2 className="animate-spin" /> please wait
            </button>
          ) : (
            <button className="bg-orange-500 hover:bg-orange-700 text-white py-2 px-4 rounded">
              Update
            </button>
          )}
        </div>
      </div>
    </form>
  );
};

export default Profile;
