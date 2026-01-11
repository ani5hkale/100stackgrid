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
import { toast } from "sonner";

export default function HomePage() {
    // Original State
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

    // Validation State
    const [validationStep, setValidationStep] = useState<"details" | "validation" | "result">("details");
    const [validationData, setValidationData] = useState({ problem: "", targetUser: "", distribution: "" });
    const [validationResult, setValidationResult] = useState<any>(null);
    const [isValidating, setIsValidating] = useState(false);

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

    const handleValidation = async () => {
        if (!validationData.problem || !validationData.targetUser || !validationData.distribution) {
            toast.error("Please answer all validation questions.");
            return;
        }
        setIsValidating(true);
        try {
            const response = await fetch("/api/validate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...validationData, idea }),
            });
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            setValidationResult(data);
            setValidationStep("result");
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsValidating(false);
        }
    };

    const handleGenerate = async () => {
        // ... (Existing generate logic, but removed the user/idea checks since they happen before)
        // Actually, keep checks for safety.
        if (!user) { router.push("/login"); return; }
        setIsLoading(true);
        setGeneratedCode(null);

        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idea, name, logo }),
            });

            // ... (rest of existing handleGenerate logic: 401, 403, success, etc)
            if (response.status === 401) { router.push("/login"); return; }
            if (response.status === 403) {
                const data = await response.json();
                if (data.limitReached) {
                    toast("Free limit reached", { description: "Check pricing?", action: { label: "Pricing", onClick: () => router.push("/pricing") } });
                    return;
                }
            }
            if (!response.ok) throw new Error((await response.json()).error || "Generation failed");

            const data = await response.json();
            setGeneratedCode(data.html);
            if (data.saved) toast.success("Project generated and saved!");
            setViewMode("preview");
        } catch (error: any) {
            toast.error(error.message);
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

    // ... (existing loading check)

    // ... (existing Landing Page View)

    // --- APP INTERFACE VIEW ---
    return (
        <main className="min-h-screen bg-black text-white font-sans selection:bg-zinc-800">
            <div className="max-w-6xl mx-auto px-6 pb-8 flex flex-col min-h-screen">

                {/* Header (App View) - Sticky */}
                <nav className="sticky top-0 z-50 flex justify-between items-center py-4 mb-8 bg-black/50 backdrop-blur-md border-b border-white/10 -mx-6 px-4 md:px-6">
                    <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setShowApp(false)}>
                        <div className="text-xl font-bold">100StackGrid</div>
                    </div>
                    {/* ... (existing header content: User Profile / Login) */}
                    <div className="flex items-center gap-4">
                        {user ? (
                            <div className="flex items-center gap-2">
                                <Link href="/profile" className="flex items-center justify-center p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white transition-colors" title={user.email}>
                                    <User className="h-5 w-5" />
                                </Link>
                                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                                    <LogOut className="h-5 w-5" />
                                </Button>
                            </div>
                        ) : (
                            <Link href="/login"><Button>Log In</Button></Link>
                        )}
                    </div>
                </nav>

                <div className="text-center space-y-2 py-8">
                    <h1 className="text-4xl font-bold tracking-tight">AI Tool Creator</h1>
                    <p className="text-zinc-500">
                        Validate your idea first, then build it instantly.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Input/Validation Section */}
                    <Card className="md:col-span-1 h-fit border-zinc-800 bg-zinc-900/50 text-white">
                        <CardHeader>
                            <CardTitle>
                                {validationStep === "details" && "Step 1: The Idea"}
                                {validationStep === "validation" && "Step 2: The Validation"}
                                {validationStep === "result" && "Step 3: The Verdict"}
                            </CardTitle>
                            <CardDescription className="text-zinc-400">
                                {validationStep === "details" && "Define your tool."}
                                {validationStep === "validation" && "Proove you need this."}
                                {validationStep === "result" && "AI Analysis Result."}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">

                            {/* STEP 1: DETAILS */}
                            {validationStep === "details" && (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">App Name</label>
                                        <Input placeholder="e.g. ROI Calculator" value={name} onChange={(e) => setName(e.target.value)} className="bg-zinc-950 border-zinc-800 text-white" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">What does it do?</label>
                                        <textarea
                                            className="flex min-h-[100px] w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-700"
                                            placeholder="Describe functionality..." value={idea} onChange={(e) => setIdea(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Logo URL (Optional)</label>
                                        <Input placeholder="https://..." value={logo} onChange={(e) => setLogo(e.target.value)} className="bg-zinc-950 border-zinc-800 text-white" />
                                    </div>
                                </>
                            )}

                            {/* STEP 2: VALIDATION FORM */}
                            {validationStep === "validation" && (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-orange-400">1. The Problem</label>
                                        <textarea
                                            className="flex min-h-[80px] w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus-visible:ring-orange-900/50"
                                            placeholder="What painful problem does this solve?"
                                            value={validationData.problem}
                                            onChange={(e) => setValidationData({ ...validationData, problem: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-orange-400">2. Target User</label>
                                        <Input
                                            placeholder="Who exactly is this for?"
                                            value={validationData.targetUser}
                                            onChange={(e) => setValidationData({ ...validationData, targetUser: e.target.value })}
                                            className="bg-zinc-950 border-zinc-800 text-white"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-orange-400">3. First 10 Users</label>
                                        <textarea
                                            className="flex min-h-[80px] w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white focus-visible:ring-orange-900/50"
                                            placeholder="How will you get your first 10 users?"
                                            value={validationData.distribution}
                                            onChange={(e) => setValidationData({ ...validationData, distribution: e.target.value })}
                                        />
                                    </div>
                                </>
                            )}

                            {/* STEP 3: RESULT */}
                            {validationStep === "result" && validationResult && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-zinc-400">Validation Score</span>
                                        <span className={cn("text-2xl font-bold", validationResult.score > 70 ? "text-green-500" : "text-red-500")}>
                                            {validationResult.score}/100
                                        </span>
                                    </div>
                                    <div className="p-3 rounded bg-zinc-950 border border-zinc-800 text-sm text-zinc-300">
                                        "{validationResult.feedback}"
                                    </div>
                                    <div className="space-y-2 text-xs text-zinc-500">
                                        <p><strong className="text-zinc-400">Problem:</strong> {validationResult.analysis.problem}</p>
                                        <p><strong className="text-zinc-400">Market:</strong> {validationResult.analysis.market}</p>
                                        <p><strong className="text-zinc-400">Growth:</strong> {validationResult.analysis.distribution}</p>
                                    </div>
                                </div>
                            )}

                        </CardContent>
                        <CardFooter className="flex gap-2">
                            {validationStep === "details" && (
                                <Button className="w-full bg-white text-black hover:bg-zinc-200" onClick={() => {
                                    if (!name || !idea) return toast.error("Please fill in details");
                                    setValidationStep("validation");
                                }}>
                                    Next: Validate Idea
                                </Button>
                            )}

                            {validationStep === "validation" && (
                                <div className="flex gap-2 w-full">
                                    <Button variant="outline" onClick={() => setValidationStep("details")} className="border-zinc-700 hover:bg-zinc-800 text-white">Back</Button>
                                    <Button className="flex-1 bg-orange-600 hover:bg-orange-700 text-white" onClick={handleValidation} disabled={isValidating}>
                                        {isValidating ? <Loader2 className="animate-spin h-4 w-4" /> : "Validate Idea"}
                                    </Button>
                                </div>
                            )}

                            {validationStep === "result" && (
                                <div className="flex gap-2 w-full">
                                    <Button variant="outline" onClick={() => setValidationStep("validation")} className="border-zinc-700 hover:bg-zinc-800 text-white">Edit</Button>
                                    <Button className={cn("flex-1", validationResult?.score > 70 ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700")} onClick={handleGenerate} disabled={isLoading}>
                                        {isLoading ? <Loader2 className="animate-spin h-4 w-4" /> : "Build MVP Anyway"}
                                    </Button>
                                </div>
                            )}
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
                                    <p>Enter details to generate your AI App.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </main>
    );
}
