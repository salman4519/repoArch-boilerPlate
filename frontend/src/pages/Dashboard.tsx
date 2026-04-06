import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Activity, Shield, Mail, LayoutDashboard, Settings, UserCircle, Bell, User } from "lucide-react";
import type { UserInterface } from "@/interfaces";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Dashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<UserInterface | null>(null);

    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) {
            setUser(JSON.parse(userData));
        } else {
            navigate("/login");
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        navigate("/login");
    };

    if (!user) return (
        <div className="flex min-h-screen items-center justify-center bg-white">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900"></div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-white">
            {/* Left Sidebar - Dark Navy Branding */}
            <div className="hidden lg:flex flex-col justify-between w-[30%] min-w-[350px] max-w-[450px] bg-[#020617] text-white p-12 relative overflow-hidden">
                {/* Subtle background graphics */}
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-[10%] left-[10%] w-[1px] h-[20%] bg-white"></div>
                    <div className="absolute top-[5%] left-[20%] w-[1px] h-[30%] bg-white"></div>
                    <div className="absolute top-[15%] left-[30%] w-[1px] h-[15%] bg-white"></div>
                    <div className="absolute bottom-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-blue-600/20 blur-[100px]"></div>
                </div>

                <div className="relative z-10">
                    <div className="w-12 h-1 bg-white mb-8"></div>
                    <h2 className="text-2xl font-light mb-1">Welcome back,</h2>
                    <h1 className="text-4xl font-bold leading-tight mb-8 truncate">
                        {user.firstName}!
                    </h1>
                    
                    <nav className="space-y-2 mt-12">
                        <Button variant="ghost" className="w-full justify-start text-white hover:bg-white/10 hover:text-white h-12 rounded-xl text-lg pl-6">
                            <LayoutDashboard className="w-5 h-5 mr-4" />
                            Overview
                        </Button>
                        <Button variant="ghost" className="w-full justify-start text-slate-400 hover:bg-white/10 hover:text-white h-12 rounded-xl text-lg pl-6">
                            <User className="w-5 h-5 mr-4" />
                            Profile
                        </Button>
                        <Button variant="ghost" className="w-full justify-start text-slate-400 hover:bg-white/10 hover:text-white h-12 rounded-xl text-lg pl-6">
                            <Settings className="w-5 h-5 mr-4" />
                            Settings
                        </Button>
                    </nav>
                </div>

                <div className="relative z-10">
                     <p className="text-slate-400 text-sm leading-relaxed mb-6">
                        Experience the power of Bodha ERP and streamline your workflow with ease.
                    </p>
                    <Button 
                        onClick={handleLogout}
                        className="w-full h-14 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl text-lg transition-all shadow-sm border border-white/10"
                    >
                        <LogOut className="w-5 h-5 mr-2" />
                        Logout
                    </Button>
                </div>
            </div>

            {/* Right Pane - Content Area */}
            <div className="flex-1 flex flex-col relative bg-white overflow-y-auto">
                {/* Top Navigation Mobile/Tablet (Visible when sidebar hidden) */}
                <nav className="lg:hidden sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-md px-6 py-4 flex justify-between items-center">
                    <div className="font-bold text-xl text-slate-900">Bodha</div>
                    <Button variant="outline" size="sm" onClick={handleLogout}>
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                    </Button>
                </nav>

                <main className="flex-1 p-8 sm:p-12 max-w-5xl w-full mx-auto">
                    <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
                                Dashboard Overview
                            </h1>
                            <p className="text-slate-500 max-w-2xl">
                                Here's a quick summary of your account and current access levels.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700">
                                <Bell className="w-5 h-5" />
                            </Button>
                            <Button className="bg-[#020617] hover:bg-slate-800 text-white rounded-xl shadow-md h-11 px-6">
                                <Activity className="w-4 h-4 mr-2" />
                                View Reports
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        <Card className="bg-slate-50/50 border border-slate-100 hover:border-slate-300 hover:shadow-lg transition-all duration-300 rounded-2xl group cursor-default">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wide">
                                    Account Status
                                </CardTitle>
                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                    <Activity className="w-5 h-5 text-emerald-600" strokeWidth={2} />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-slate-900 mb-1">Active</div>
                                <div className="inline-flex items-center gap-1.5 mt-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                    <p className="text-sm font-medium text-slate-600">Fully verified</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-slate-50/50 border border-slate-100 hover:border-slate-300 hover:shadow-lg transition-all duration-300 rounded-2xl group cursor-default">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wide">
                                    Access Role
                                </CardTitle>
                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                    <Shield className="w-5 h-5 text-violet-600" strokeWidth={2} />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-slate-900 capitalize mb-1">{user.role || 'Member'}</div>
                                <p className="text-sm text-slate-500 mt-2">Current assigned permissions</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-slate-50/50 border border-slate-100 hover:border-slate-300 hover:shadow-lg transition-all duration-300 rounded-2xl group cursor-default">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wide">
                                    Contact Info
                                </CardTitle>
                                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                    <Mail className="w-5 h-5 text-blue-600" strokeWidth={2} />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-lg font-bold text-slate-900 truncate mb-1" title={user.email}>{user.email}</div>
                                <p className="text-sm text-slate-500 mt-2">Primary communication</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="mt-10">
                        <Card className="bg-slate-50/50 border border-slate-100 rounded-2xl overflow-hidden">
                            <div className="h-1 w-full bg-slate-900"></div>
                            <div className="p-8 flex flex-col md:flex-row items-center gap-6">
                                <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center border-4 border-slate-100 shadow-md">
                                    <UserCircle className="w-14 h-14 text-slate-300" strokeWidth={1} />
                                </div>
                                <div className="text-center md:text-left flex-1">
                                    <h3 className="text-2xl font-bold text-slate-900">{user.firstName} {user.lastName}</h3>
                                    <p className="text-slate-500 text-lg">{user.email}</p>
                                    <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                                        <span className="px-3 py-1 bg-white text-slate-700 rounded-full text-xs font-bold border border-slate-200 shadow-sm uppercase tracking-wider">Profile complete</span>
                                        <span className="px-3 py-1 bg-white text-slate-400 rounded-full text-xs font-bold border border-slate-200 shadow-sm uppercase tracking-wider">2FA disabled</span>
                                    </div>
                                </div>
                                <Button variant="outline" className="rounded-xl mt-4 md:mt-0 h-12 px-6 border-slate-200 hover:bg-slate-100 font-bold">
                                    Edit Profile
                                </Button>
                            </div>
                        </Card>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
