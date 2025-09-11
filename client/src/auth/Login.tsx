import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  userLoginSchema,
  userSignupSchema,
  type LoginInputState,
  type SignupInputState,
} from "@/schema/userSchema";
import { useUserStore } from "@/store/useUserStore";
import {
  Loader2,
  Lock,
  LockKeyhole,
  Mail,
  SeparatorHorizontal,
} from "lucide-react";
import React, { type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

// type LoginInputState = {
//     email: string;
//     password: string;
// }
const Login = () => {
  const navigate = useNavigate();
  const [input, setInput] = React.useState<LoginInputState>({
    email: "",
    password: "",
  });

  const [errors, setErrors] = React.useState<Partial<LoginInputState>>({});
  const { loading, login } = useUserStore();
  const changeEventHandler = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInput({ ...input, [name]: value });
  };

  const loginSubmitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // form validation check start
    const result = userLoginSchema.safeParse(input);
    if (!result.success) {
      const fieldError = result.error.formErrors.fieldErrors;
      setErrors(fieldError as Partial<LoginInputState>);
      return;
    }
    // login api implementation start here
    try {
      await login(input);
      // After successful login, redirect based on role
      const state = useUserStore.getState();
      const role = state.user?.role;
      if (role === 'admin') return navigate('/admin/dashboard');
      if (role === 'restaurant_owner') return navigate('/restaurant-owner/dashboard');
      return navigate('/');
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form
        onSubmit={loginSubmitHandler}
        className="md:p-8 w-full max-w-md rounded-lg  md:border-gray-300 rounded-lg mx-4"
      >
        <div className="mb-4">
          <h1 className="font-bold text-2xl">Patel Eats</h1>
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
          </div>
          {errors ? (
            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
          ) : null}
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
          </div>
          {errors ? (
            <p className="text-red-500 text-sm mt-1">{errors.password}</p>
          ) : null}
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
              Login
            </Button>
          )}

          <Link
            to="/forgot-password"
            className="text-sm text-gray-500 hover:text-blue-500 hover:underline block text-center mt-2"
          >
            Forgot Password?
          </Link>
        </div>

        <Separator className="my-4" />
        <div className="space-x-2 flex align-items-center text-gray-500 mb-4">
          <p>Don't have an account?</p>
          <Link to="/signup" className="text-blue-500 hover:underline">
            sign up
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Login;
