import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { AuthService, errorMessage } from "@/services/authService";
import { appConfig } from "@/config/app.config";

const formSchema = z.object({
  firstName: z.string().min(2, { message: "First name must be at least 2 characters" }),
  lastName: z.string().min(2, { message: "Last name must be at least 2 characters" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    .max(128)
    .regex(/[A-Za-z]/, { message: "Password must contain a letter" })
    .regex(/[0-9]/, { message: "Password must contain a number" }),
});

const Register = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            password: "",
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        const payload = {
            name: `${values.firstName} ${values.lastName}`.trim(),
            email: values.email,
            password: values.password,
        };
        try {
            await AuthService.registerUser(payload);
            toast.success("Account created! Please sign in.");
            navigate("/login");
        } catch (error) {
            toast.error(errorMessage(error, "Registration failed. Please try again."));
        }
    };

    return (
        <div className="flex min-h-screen bg-white">
            {/* Left Pane - Register Form */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 sm:p-16 relative">
                <div className="w-full max-w-md">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Create Account</h1>
                        <p className="text-slate-500">Sign up to get started with {appConfig.name}.</p>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="firstName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-slate-700 font-bold text-xs uppercase tracking-wide">First Name</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" strokeWidth={1.5} />
                                                    <Input 
                                                        className="pl-12 h-14 bg-slate-50/50 border-slate-200 focus:border-slate-400 focus:ring-slate-400 transition-all rounded-xl text-md shadow-sm" 
                                                        placeholder="John" 
                                                        {...field} 
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="lastName"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-slate-700 font-bold text-xs uppercase tracking-wide">Last Name</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" strokeWidth={1.5} />
                                                    <Input 
                                                        className="pl-12 h-14 bg-slate-50/50 border-slate-200 focus:border-slate-400 focus:ring-slate-400 transition-all rounded-xl text-md shadow-sm" 
                                                        placeholder="Doe" 
                                                        {...field} 
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-slate-700 font-bold text-xs uppercase tracking-wide">Email</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" strokeWidth={1.5} />
                                                <Input 
                                                    className="pl-12 h-14 bg-slate-50/50 border-slate-200 focus:border-slate-400 focus:ring-slate-400 transition-all rounded-xl text-md shadow-sm" 
                                                    placeholder="name@example.com" 
                                                    {...field} 
                                                />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-slate-700 font-bold text-xs uppercase tracking-wide">Password</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" strokeWidth={1.5} />
                                                <Input 
                                                    className="pl-12 pr-12 h-14 bg-slate-50/50 border-slate-200 focus:border-slate-400 focus:ring-slate-400 transition-all rounded-xl text-md shadow-sm" 
                                                    type={showPassword ? "text" : "password"} 
                                                    placeholder="••••••••" 
                                                    {...field} 
                                                />
                                                <button 
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                                                >
                                                    {showPassword ? (
                                                        <Eye className="h-5 w-5" strokeWidth={1.5} />
                                                    ) : (
                                                        <EyeOff className="h-5 w-5" strokeWidth={1.5} />
                                                    )}
                                                </button>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            
                            <Button 
                                className="w-full h-14 bg-[#020617] hover:bg-slate-800 text-white font-medium rounded-xl text-lg transition-all shadow-lg mt-4" 
                                type="submit" 
                                disabled={form.formState.isSubmitting}
                            >
                                {form.formState.isSubmitting ? "Creating account..." : "Sign Up"}
                            </Button>
                        </form>
                    </Form>
                    
                    <div className="mt-8 text-center">
                        <p className="text-sm text-slate-500">
                            Already have an account?{" "}
                            <Link to="/login" className="text-slate-900 font-semibold hover:underline">
                                Login
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Pane - Dark Navy Branding */}
            <div className="hidden lg:flex flex-col justify-center w-[45%] bg-[#020617] text-white p-16 relative overflow-hidden">
                {/* Subtle background graphics */}
                <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-[10%] right-[10%] w-[1px] h-[20%] bg-white"></div>
                    <div className="absolute top-[5%] right-[20%] w-[1px] h-[30%] bg-white"></div>
                    <div className="absolute top-[15%] right-[30%] w-[1px] h-[15%] bg-white"></div>
                    <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-cyan-600/20 blur-[100px]"></div>
                </div>

                <div className="relative z-10 max-w-lg min-h-[300px] flex flex-col justify-center ml-auto pr-10">
                    <div className="w-12 h-1 bg-white mb-8"></div>
                    <h2 className="text-3xl font-light mb-1">Welcome!</h2>
                    <h1 className="text-6xl font-bold leading-tight mb-8">
                        Join us<br />
                        TODAY
                    </h1>
                    <p className="text-slate-400 text-lg leading-relaxed max-w-md">
                        Create your {appConfig.name} account.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
