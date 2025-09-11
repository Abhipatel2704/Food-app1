import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"
import {  Loader2, Mail } from "lucide-react"
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUserStore } from "@/store/useUserStore";

const ForgotPassword = () => {
    const [email, setEmail] = useState<string>("");
    const { loading, forgotPassword } = useUserStore();
    const navigate = useNavigate();

    const submitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            await forgotPassword(email);
            // Optionally navigate or show a message
            navigate("/login"); // or show a "Check your email" message
        } catch (error) {
            // error toast is already handled in the store
        }
    };

  return (
    <div className="flex items-center justify-center min-h-screen">
        <form
            className="md:p-8 w-full max-w-md rounded-lg md:border-gray-300 rounded-lg mx-4"
            onSubmit={submitHandler}
        >
            <div className="relative text-center mb-4">
            <h1 className="m-4 font-bold text-2xl">Forgot Password</h1>
            <p className="m-2 text-gray-600">Enter your email to reset your password.</p>
              <Input
                type="email"
                placeholder="Email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 focus-visible:ring-2"
              />
              <Mail className="absolute inset-y-21.5 pl-2 text-gray-500 pointer-events-none" />
            </div>
            <div className="mb-4">
                {loading ? (
                  <Button className="bg-orange-500 hover:bg-orange-800 w-full" disabled>
                    <Loader2 className="animate-spin mr-2" /> Please wait
                  </Button>
                ) : (
                  <Button type="submit" className="bg-orange-500 hover:bg-orange-800 w-full">
                    Send Reset Link
                  </Button>
                )}
                <div>
                    <Link to="/login" className="text-gray-500 hover:text-blue-500 hover:underline block text-center mt-4">
                      Back to Login
                    </Link>
                </div>
            </div>
        </form>
    </div>
  )
}

export default ForgotPassword