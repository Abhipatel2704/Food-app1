import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { userSignupSchema, type SignupInputState } from "@/schema/userSchema";
import { useUserStore } from "@/store/useUserStore";
import {
  Contact,
  Loader2,
  Lock,
  LockKeyhole,
  Mail,
  Phone,
  SeparatorHorizontal,
  User,
} from "lucide-react";
import React, { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

// type SignupInputState = {
//     fullname:String;
//     contact:String;
//     email: string;
//     password: string;
// }
const Signup = () => {
  const [input, setInput] = useState<SignupInputState>({
    fullname: "",
    email: "",
    contact: "",
    password: "",
  });

  const [errors, setErrors] = useState<Partial<SignupInputState>>({});
  const { signup, loading } = useUserStore();
  const navigate = useNavigate();
  const changeEventHandler = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInput({ ...input, [name]: value });
  };

  const SignupSubmitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // form validation check start
    const result = userSignupSchema.safeParse(input);
    if (!result.success) {
      const fieldError = result.error.formErrors.fieldErrors;
      setErrors(fieldError as Partial<SignupInputState>);
      return;
    }
    console.log("hi", result);
    // signup api implementation start here
    try {
      await signup(input);
      navigate("/Verify-Email");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form
        onSubmit={SignupSubmitHandler}
        className="md:p-8 w-full max-w-md rounded-lg  md:border-gray-300 rounded-lg mx-4"
      >
        <div className="mb-4">
          <h1 className="font-bold text-2xl">Patel Eats</h1>
        </div>
        <div className="mb-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Full name"
              className="pl-10 focus-visible:ring-2"
              name="fullname"
              value={input.fullname}
              onChange={changeEventHandler}
            />
            <User className="absolute inset-y-1.5 left-2 text-gray-500 pointer-events-none" />

            {errors ? (
              <p className="text-red-500 text-sm mt-1">{errors.fullname}</p>
            ) : null}
          </div>
        </div>
        <div className="mb-4">
          <div className="relative">
            <Input
              type="email"
              placeholder="Email"
              className="pl-10 focus-visible:ring-2"
              name="email"
              value={input.email}
              onChange={changeEventHandler}
            />
            <Mail className="absolute inset-y-1.5 left-2 text-gray-500 pointer-events-none" />

            {errors ? (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            ) : null}
          </div>
        </div>
        <div className="mb-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Contact"
              className="pl-10 focus-visible:ring-2"
              name="contact"
              value={input.contact}
              onChange={changeEventHandler}
            />
            <Phone className="absolute inset-y-1.5 left-2 text-gray-500 pointer-events-none" />

            {errors ? (
              <p className="text-red-500 text-sm mt-1">{errors.contact}</p>
            ) : null}
          </div>
        </div>

        <div className="mb-4">
          <div className="relative">
            <Input
              type="Password"
              placeholder="Password"
              className="pl-10 focus-visible:ring-2"
              name="password"
              value={input.password}
              onChange={changeEventHandler}
            />
            <LockKeyhole className="absolute inset-y-1.5 left-2 text-gray-500 pointer-events-none" />

            {errors ? (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            ) : null}
          </div>
        </div>

        <div className="mb-4">
          {loading ? (
            <Button
              className="bg-orange-500 hover:bg-orange-800 w-full"
              disabled
            >
              <Loader2 className="animate-spin mr-2" /> Please wait
            </Button>
          ) : (
            <Button
              type="submit"
              className="bg-orange-500 hover:bg-orange-800 w-full"
            >
              Signup
            </Button>
          )}
        </div>

        <Separator className="my-4" />
        <div className="space-x-2 flex align-items-center text-gray-500 mb-4">
          <p>Already have an account?</p>
          <Link to="/login" className="text-blue-500 hover:underline">
            Login
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Signup;
