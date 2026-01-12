"use client";

import { SiteHeader } from "@/components/site-header";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, User, Layout, Calendar, Rocket, Download } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null);
    const [profile, setProfile] = useState<any>(null);
    const [apps, setApps] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        const getData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/login");
                return;
            }
            setUser(user);

            // Fetch Profile
            const { data: profileData, error: profileError } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

            if (profileError) {
                console.error("Profile fetch error:", profileError);
            }
            setProfile(profileData);

            // Fetch Generated Apps (via API)
            try {
                const res = await fetch("/api/projects");
                if (!res.ok) throw new Error("Failed to fetch projects");
                const data = await res.json();
                setApps(data.projects || []);
            } catch (err) {
                console.error("Apps fetch error:", err);
            }

            setIsLoading(false);
        };
        getData();
    }, [supabase, router]);

    const handleDownload = (code: string, name: string) => {
        const blob = new Blob([code], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${name.toLowerCase().replace(/\s+/g, "-")}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleNetlifyDeploy = (code: string, name: string) => {
        // Since we don't have a repo, we guide them to Netlify Drop
        // Or we could trigger a download and open Netlify Drop in a new tab
        handleDownload(code, name);
        window.open("https://app.netlify.com/drop", "_blank");
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-black">
                <Loader2 className="animate-spin h-8 w-8 text-zinc-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-zinc-800">
            <SiteHeader />
            <main className="max-w-6xl mx-auto px-6 py-12">

                {/* Profile Header */}
                <div className="flex flex-col md:flex-row gap-8 mb-16">
                    <Card className="flex-1 bg-zinc-900 border-zinc-800 text-white">
                        <CardHeader className="flex flex-row items-center gap-4">
                            <div className="h-16 w-16 bg-zinc-800 rounded-full flex items-center justify-center">
                                <User className="h-8 w-8 text-zinc-400" />
                            </div>
                            <div>
                                <CardTitle className="text-2xl">{profile?.full_name || "User"}</CardTitle>
                                <CardDescription className="text-zinc-400">{user?.email}</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-4 mt-2">
                                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                                    <div className="text-sm text-zinc-500 mb-1">Joined</div>
                                    <div className="text-lg font-bold">
                                        {new Date(user?.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800">
                                    <div className="text-sm text-zinc-500 mb-1">Lifetime Projects</div>
                                    <div className="text-lg font-bold">{profile?.total_generations || profile?.generations_count || 0}</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Billing & Credits Stats */}
                    <Card className="flex-1 bg-zinc-900 border-zinc-800 text-white">
                        <CardHeader className="flex flex-row justify-between items-center">
                            <div>
                                <CardTitle>Billing & Usage</CardTitle>
                                <CardDescription className="text-zinc-400">Manage your subscription.</CardDescription>
                            </div>
                            <div className="px-3 py-1 rounded-full bg-zinc-800 text-xs font-mono uppercase text-zinc-400 border border-zinc-700">
                                {profile?.plan_type || "Free"} Plan
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="mb-6 space-y-4">
                                <div>
                                    <div className="flex justify-between mb-2 text-sm">
                                        <span className="text-zinc-400">Credits Remaining</span>
                                        <span className="font-bold text-white text-lg">{profile?.credits ?? 5}</span>
                                    </div>
                                    {/* Visual Bar for credits (Assuming 500 max for visual scale) */}
                                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-white transition-all duration-500"
                                            style={{ width: `${Math.min(((profile?.credits || 0) / 500) * 100, 100)}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-zinc-500 mt-2">
                                        1 generation/modification = 1 credit.
                                    </p>
                                </div>

                                <div className="pt-4 border-t border-zinc-800">
                                    <div className="flex justify-between mb-2 text-sm">
                                        <span className="text-zinc-400">Active Projects</span>
                                        <span className="font-bold text-white text-lg">
                                            {apps.length}
                                            <span className="text-zinc-500 text-sm font-normal"> / {profile?.generations_limit > 1000 ? "∞" : (profile?.generations_limit || 1)}</span>
                                        </span>
                                    </div>
                                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500 transition-all duration-500"
                                            style={{ width: `${profile?.generations_limit > 1000 ? 5 : Math.min((apps.length / (profile?.generations_limit || 1)) * 100, 100)}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <Button className="w-full bg-white text-black hover:bg-zinc-200" onClick={() => router.push("/pricing")}>
                                Buy More Credits
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Projects List */}
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Layout className="h-6 w-6" /> Your Projects
                </h2>

                {apps.length === 0 ? (
                    <div className="text-center py-20 bg-zinc-900/50 rounded-2xl border border-zinc-800 border-dashed">
                        <p className="text-zinc-500 mb-4">You haven't created any projects yet.</p>
                        <Button onClick={() => router.push("/")} className="bg-white text-black hover:bg-zinc-200">
                            Create New Project
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {apps.map((app) => (
                            <Card key={app.id} className="bg-zinc-900 border-zinc-800 text-white hover:border-zinc-700 transition-colors">
                                <CardHeader>
                                    <CardTitle className="text-lg truncate">{app.name || "Untitled Project"}</CardTitle>
                                    <CardDescription className="text-zinc-500 text-xs truncate">
                                        {new Date(app.created_at).toLocaleDateString()}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <p className="text-sm text-zinc-400 line-clamp-2 min-h-[40px]">
                                        {app.prompt}
                                    </p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-full bg-zinc-950 border-zinc-800 hover:bg-zinc-800 hover:text-white"
                                            onClick={() => handleDownload(app.code, app.name || "app")}
                                        >
                                            <Download className="h-3 w-3 mr-2" /> Download
                                        </Button>
                                        <Button
                                            size="sm"
                                            className="w-full bg-teal-600 hover:bg-teal-700 text-white border-0"
                                            onClick={() => handleNetlifyDeploy(app.code, app.name || "app")}
                                        >
                                            <Rocket className="h-3 w-3 mr-2" /> Deploy
                                        </Button>
                                    </div>
                                    <p className="text-[10px] text-zinc-600 text-center">
                                        *Deploy downloads file & opens Netlify Drop
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
