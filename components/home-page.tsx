"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Loader2, Wand2, Code, Eye, Download, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function HomePage() {
    const [idea, setIdea] = useState("");
    const [name, setName] = useState("");
    const [logo, setLogo] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [generatedCode, setGeneratedCode] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<"preview" | "code">("preview");
    const [user, setUser] = useState<any>(null);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [showApp, setShowApp] = useState(false);

    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            setCheckingAuth(false);
        };
        checkUser();
    }, [supabase]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.refresh();
        setUser(null);
    };

    const handleGenerate = async () => {
        if (!user) {
            router.push("/login");
            return;
        }
        if (!idea || !name) return;
        setIsLoading(true);
        setGeneratedCode(null);

        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idea, name, logo }),
            });

            if (response.status === 401) {
                router.push("/login");
                return;
            }

            if (response.status === 403) {
                const data = await response.json();
                if (data.limitReached) {
                    if (confirm("Free limit reached. Would you like to check our pricing?")) {
                        router.push("/pricing");
                    }
                    return;
                }
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || "Generation failed");
            }

            const data = await response.json();
            setGeneratedCode(data.html);
            if (data.saved) {
                alert("Project generated and saved to your Profile!");
            }
            setViewMode("preview");
        } catch (error: any) {
            console.error(error);
            alert(error.message || "Something went wrong. Please check your API keys or subscription status.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = () => {
        if (!generatedCode) return;
        const blob = new Blob([generatedCode], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${name.toLowerCase().replace(/\s+/g, "-")}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    if (checkingAuth) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-black">
                <Loader2 className="animate-spin h-8 w-8 text-zinc-500" />
            </div>
        );
    }

    // --- LANDING PAGE VIEW ---
    if (!showApp) {
        return (
            <main className="min-h-screen bg-black text-white font-sans selection:bg-zinc-800">
                <div className="max-w-6xl mx-auto px-6 pb-8 flex flex-col min-h-screen">
                    {/* Header: Sticky, Blurry, Black/50 */}
                    <nav className="sticky top-0 z-50 flex justify-between items-center py-4 mb-20 bg-black/50 backdrop-blur-md border-b border-white/10 -mx-6 px-4 md:px-6">
                        <div className="flex items-center gap-2 md:gap-3">
                            <div className="text-lg md:text-xl font-bold tracking-tighter">100StackGrid</div>
                        </div>
                        <div className="flex items-center gap-4">
                            {user ? (
                                <div className="flex items-center gap-2">
                                    <Link href="/profile" className="text-sm text-zinc-400 max-w-[100px] truncate hover:text-white transition-colors cursor-pointer">{user.email}</Link>
                                    <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-zinc-400 hover:text-white hover:bg-zinc-900">
                                        Sign Out
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-4">
                                    <Link href="/pricing" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                                        Pricing
                                    </Link>
                                    <Link href="/login">
                                        <Button variant="outline" className="bg-transparent border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-white transition-colors">Log In</Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </nav>

                    {/* Hero Content */}
                    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 max-w-4xl mx-auto -mt-20">
                        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white">
                            Build, launch, and monetize <br className="hidden md:block" />
                            your SaaS idea instantly.
                        </h1>
                        <p className="text-lg md:text-xl text-zinc-400 max-w-2xl leading-relaxed">
                            The unified AI generator for builders, creators, and solo founders.
                            Focus on the idea, we handle the code, validation, and deployment.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 pt-4">
                            <Button
                                onClick={() => setShowApp(true)}
                                className="h-12 px-8 text-base bg-white text-black hover:bg-zinc-200 transition-all font-semibold rounded-full"
                            >
                                Start Building
                            </Button>
                            <Button
                                onClick={() => setShowApp(true)}
                                variant="outline"
                                className="h-12 px-8 text-base bg-zinc-950 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-white transition-all rounded-full"
                            >
                                View Demo
                            </Button>
                        </div>
                    </div>

                    {/* Feature Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-24 pb-12">
                        <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-colors">
                            <div className="mb-4 text-white">
                                <Wand2 className="h-6 w-6" />
                            </div>
                            <h3 className="text-lg font-bold mb-2 text-white">AI Powered Gen</h3>
                            <p className="text-zinc-500 text-sm leading-relaxed">Visualize all your micro-SaaS projects. Describe it, and our AI builds the entire MVP in seconds.</p>
                        </div>
                        <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-colors">
                            <div className="mb-4 text-orange-400">
                                <Code className="h-6 w-6" />
                            </div>
                            <h3 className="text-lg font-bold mb-2 text-white">Production Ready</h3>
                            <p className="text-zinc-500 text-sm leading-relaxed">Rapidly deploy boilerplate configurations. Clean code using Tailwind CSS and Alpine.js.</p>
                        </div>
                        <div className="p-6 rounded-2xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-colors">
                            <div className="mb-4 text-blue-400">
                                <Download className="h-6 w-6" />
                            </div>
                            <h3 className="text-lg font-bold mb-2 text-white">Instant Export</h3>
                            <p className="text-zinc-500 text-sm leading-relaxed">Earn digital assets. Download your single-file app immediately and host it anywhere.</p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 text-sm text-zinc-400 font-medium py-10 border-t border-zinc-800/50 mt-12 bg-black">
                        <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                        <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link>
                        <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
                        <Link href="/rewards" className="hover:text-white transition-colors">Rewards</Link>
                    </div>
                </div>
            </main>
        );
    }

    // --- APP INTERFACE VIEW ---
    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black font-sans text-zinc-900 dark:text-zinc-50 p-6 md:p-12">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Header (App View) */}
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setShowApp(false)}>
                        <div className="text-xl font-bold">StackGrid</div>
                    </div>
                    <div className="flex items-center gap-4">
                        {user ? (
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 text-sm text-zinc-600 bg-white border border-zinc-200 px-3 py-1.5 rounded-full">
                                    <User className="h-4 w-4" />
                                    <span className="max-w-[100px] truncate">{user.email}</span>
                                </div>
                                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                                    <LogOut className="h-4 w-4" />
                                </Button>
                            </div>
                        ) : (
                            <Link href="/login">
                                <Button>Log In</Button>
                            </Link>
                        )}
                    </div>
                </div>

                <div className="text-center space-y-2 py-8">
                    <h1 className="text-4xl font-bold tracking-tight">SaaS Generator</h1>
                    <p className="text-zinc-500">
                        Describe your idea, and we'll build a single-file MVP instantly.
                        {!user && <span className="block mt-2 text-sm text-orange-600">Login required to generate.</span>}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Input Section */}
                    <Card className="md:col-span-1 h-fit">
                        <CardHeader>
                            <CardTitle>Details</CardTitle>
                            <CardDescription>Define your tool.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">App Name</label>
                                <Input
                                    placeholder="e.g. ROI Calculator"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">What does it do?</label>
                                <textarea
                                    className="flex min-h-[100px] w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-background placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Describe functionality..."
                                    value={idea}
                                    onChange={(e) => setIdea(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Logo URL (Optional)</label>
                                <Input
                                    placeholder="https://..."
                                    value={logo}
                                    onChange={(e) => setLogo(e.target.value)}
                                />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button
                                className="w-full"
                                onClick={handleGenerate}
                                disabled={isLoading || !idea || !name}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Wand2 className="mr-2 h-4 w-4" />
                                        {user ? "Generate MVP" : "Login to Generate"}
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>

                    {/* Preview Section */}
                    <Card className="md:col-span-2 min-h-[500px] flex flex-col">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <div className="space-y-1">
                                <CardTitle>Preview</CardTitle>
                                <CardDescription>
                                    {generatedCode ? "Your app is ready." : "Waiting for generation..."}
                                </CardDescription>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="flex items-center border rounded-md bg-zinc-100 p-1">
                                    <button
                                        onClick={() => setViewMode("preview")}
                                        className={cn(
                                            "p-1.5 rounded-sm transition-all",
                                            viewMode === "preview" ? "bg-white shadow-sm" : "text-zinc-500 hover:text-zinc-900"
                                        )}
                                    >
                                        <Eye className="h-4 w-4" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode("code")}
                                        className={cn(
                                            "p-1.5 rounded-sm transition-all",
                                            viewMode === "code" ? "bg-white shadow-sm" : "text-zinc-500 hover:text-zinc-900"
                                        )}
                                    >
                                        <Code className="h-4 w-4" />
                                    </button>
                                </div>
                                {generatedCode && (
                                    <Button variant="outline" size="sm" onClick={handleDownload}>
                                        <Download className="h-4 w-4 mr-2" />
                                        Download
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 p-0 overflow-hidden relative bg-zinc-100/50">
                            {generatedCode ? (
                                viewMode === "preview" ? (
                                    <iframe
                                        srcDoc={generatedCode}
                                        className="w-full h-full border-0"
                                        title="Preview"
                                        sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
                                    />
                                ) : (
                                    <div className="relative w-full h-full overflow-auto bg-zinc-950 p-4 text-xs text-zinc-300 font-mono">
                                        <pre>{generatedCode}</pre>
                                    </div>
                                )
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-zinc-400 space-y-4">
                                    <div className="h-16 w-16 rounded-full bg-zinc-100 flex items-center justify-center">
                                        <Wand2 className="h-8 w-8 text-zinc-300" />
                                    </div>
                                    <p>Enter details to generate your SaaS.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </main>
    );
}
