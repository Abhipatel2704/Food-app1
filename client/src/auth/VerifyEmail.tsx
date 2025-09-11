import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUserStore } from "@/store/useUserStore";
import { Loader2 } from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

function VerifyEmail() {
    
    const [otp,setotp] = useState<String[]>(["", "", "", "", "", ""]);
    const inputRef=useRef<any>([]);
    const navigate = useNavigate();
const {loading,verifyEmail} = useUserStore();

    const handleChange=(index:number,value:String)=>{
        if(/^[a-zA-Z0-9]$/.test(value) || value === "") {
            const newOtp = [...otp];
            newOtp[index] = value;
            setotp(newOtp);
        }

        // move to next input
        if(value!=='' && index < 5) {
            inputRef.current[index + 1].focus();
        }
    }

    const handleKeyDown=(index:number,e:React.KeyboardEvent<HTMLInputElement>)=>{
        if(e.key === "Backspace" && !otp[index] && index > 0) {
            inputRef.current[index - 1].focus();
        }
    }

    
    const submitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const verificationCode = otp.join("");
    try {
      await verifyEmail(verificationCode);
      navigate("/");
    } catch (error) {console.log(error);
    }
  };
  return (
    <div className="flex items-center justify-center h-screen w-full">
        <div className="p-8 rounded-md w-full max-w-md flex flex-col gap-10 border border-gray-300">
          <h1 className="text-2xl font-bold">Verify Email</h1>
          <p className="text-sm text-gray-600">Enter the 6-digit code sent to your email address</p>

          <form onSubmit={submitHandler}>
            <div className="flex justify-between items-center gap-2">
                {
                    otp.map((letter:String,idx:number) => (
                    <Input
                        ref={(el) => inputRef.current[idx] = el}
                        onChangeCapture={(e:ChangeEvent<HTMLInputElement>) => handleChange(idx,e.target.value)}
                        onKeyDown={(e) => handleKeyDown(idx,e)}
                        className="md:w-12 md:h-12 w-10 h-10 text-center text-sm md:text-2xl font-normal md:font-bold rounded-lg focus:outline-none focus:ring-0 focus:ring-indigo-500"
                        key={idx}
                        type="text"
                        maxLength={1}
                        value={letter}
                        onChange={(e) => {
                            const newOtp = [...otp];
                            newOtp[idx] = e.target.value;
                            setotp(newOtp);
                        }}
                    />
                ))
                }
            </div>
            {loading ? (
              <Button className="bg-orange-500 hover:bg-orange-800 w-full mt-4" disabled>
                <Loader2 className="animate-spin" /> Please wait
              </Button>
            ) : (
              <Button type="submit" className="w-full mt-4 bg-orange-500 hover:bg-orange-800">Verify</Button>
            )}
          </form>

        </div>
    </div>
  )
}

export default VerifyEmail