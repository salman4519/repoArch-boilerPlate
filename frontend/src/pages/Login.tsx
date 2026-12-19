import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import { User, Lock, Eye, EyeOff } from "lucide-react";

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
import { errorMessage } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import { appConfig } from "@/config/app.config";

const formSchema = z.object({
    email: z.string().email({ message: "Invalid email address" }),
    password: z.string().min(1, { message: "Password is required" }),
});

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            await login(values.email, values.password);
            toast.success("Welcome back!");
            const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;
            navigate(from || "/dashboard", { replace: true });
        } catch (error) {
            toast.error(errorMessage(error, "Invalid credentials."));
            form.resetField("password");
        }
    };

    return (
        <div className="flex min-h-screen bg-white">
            {/* Left Pane - Dark Navy Branding */}
            <div className="hidden lg:flex flex-col justify-center w-[45%] bg-[#020617] text-white p-16 relative overflow-hidden">
                {/* Subtle background graphics */}
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-[10%] left-[10%] w-[1px] h-[20%] bg-white"></div>
                    <div className="absolute top-[5%] left-[20%] w-[1px] h-[30%] bg-white"></div>
                    <div className="absolute top-[15%] left-[30%] w-[1px] h-[15%] bg-white"></div>
                    <div className="absolute bottom-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-blue-600/20 blur-[100px]"></div>
                </div>

                <div className="relative z-10 max-w-lg">
                    <div className="w-12 h-1 bg-white mb-8"></div>
                    <h2 className="text-3xl font-light mb-1">Hello!</h2>
                    <h1 className="text-6xl font-bold leading-tight mb-8">
                        Have a<br />
                        GOOD DAY
                    </h1>
                    <p className="text-slate-400 text-lg leading-relaxed max-w-md">
                        Welcome back to {appConfig.name}. Sign in to continue.
                    </p>
                </div>
            </div>

            {/* Right Pane - Login Form */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 sm:p-16 relative">
                <div className="w-full max-w-md">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Login</h1>
                        <p className="text-slate-500">Enter your credentials to access your account.</p>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-slate-700 font-bold text-xs uppercase tracking-wide">Email</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" strokeWidth={1.5} />
                                                <Input 
                                                    className="pl-12 h-14 bg-slate-50/50 border-slate-200 focus:border-slate-400 focus:ring-slate-400 transition-all rounded-xl text-md shadow-sm" 
                                                    placeholder="name@example.com" autoComplete="username" 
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
                                                    placeholder="••••••••" autoComplete="current-password" 
                                                    {...field} 
                                                />
                                                <button 
                                                    type="button"
                                                    aria-label={showPassword ? "Hide password" : "Show password"}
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
                                {form.formState.isSubmitting ? "Logging in..." : "Login"}
                            </Button>
                        </form>
                    </Form>
                    
                    {appConfig.allowRegistration && (
                    <div className="mt-8 text-center">
                        <p className="text-sm text-slate-500">
                            Don't have an account?{" "}
                            <Link to="/register" className="text-slate-900 font-semibold hover:underline">
                                Register
                            </Link>
                        </p>
                    </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
