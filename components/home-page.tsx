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

    // Modification State
    const [modificationPrompt, setModificationPrompt] = useState("");
    const [isModifying, setIsModifying] = useState(false);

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
        if (!user) { router.push("/login"); return; }
        setIsLoading(true);
        setGeneratedCode(null);

        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idea, name, logo }),
            });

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

    const handleModify = async () => {
        if (!modificationPrompt) return toast.error("Please enter a modification instruction");
        if (!generatedCode) return toast.error("No code to modify");

        setIsModifying(true);
        try {
            // Encode code to base64 to avoid WAF/Firewall blocking HTML tags in JSON body
            // Handling unicode characters properly
            const encodedCode = btoa(unescape(encodeURIComponent(generatedCode)));

            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "modify",
                    idea: modificationPrompt,
                    previousCode: encodedCode
                }),
            });

            if (response.status === 401) { router.push("/login"); return; }

            const isJson = response.headers.get("content-type")?.includes("application/json");
            const data = isJson ? await response.json() : null;

            if (response.status === 403) {
                if (data && data.limitReached) {
                    toast.error("Limit reached. Please upgrade.");
                    return;
                }
            }

            if (!response.ok) {
                const errorMessage = data?.error || (await response.text()) || "Modification failed";
                throw new Error(errorMessage);
            }

            setGeneratedCode(data.html);
            setModificationPrompt(""); // Clear input
            toast.success("Design updated! (-1 credit)");
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsModifying(false);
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
                                    <Link href="/profile" className="flex items-center justify-center p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white transition-colors" title={user.email}>
                                        <User className="h-5 w-5" />
                                    </Link>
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
                            your AI Tool idea instantly.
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
                            <p className="text-zinc-500 text-sm leading-relaxed">Visualize all your micro-tools. Describe it, and our AI builds the entire MVP in seconds.</p>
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
                    <div className="flex flex-col items-center justify-center gap-6 text-sm text-zinc-400 font-medium py-10 border-t border-zinc-800/50 mt-12 bg-black">
                        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
                            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                            <Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link>
                            <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
                            <Link href="/rewards" className="hover:text-white transition-colors">Rewards</Link>
                        </div>
                        {/* Social Media Icons */}
                        <div className="flex items-center gap-6">
                            <a href="https://youtube.com/@100stackgrid" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors" aria-label="YouTube">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
                            </a>
                            <a href="https://instagram.com/100stackgrid" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors" aria-label="Instagram">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" /></svg>
                            </a>
                            <a href="https://reddit.com/r/100stackgrid" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-white transition-colors" aria-label="Reddit">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" /></svg>
                            </a>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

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
                    <Card className="md:col-span-2 min-h-[500px] flex flex-col relative group">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-white border-b border-zinc-100 rounded-t-lg z-10">
                            <div className="space-y-1">
                                <CardTitle>Preview</CardTitle>
                                <CardDescription>
                                    {generatedCode ? "Interactive Preview" : "Waiting for generation..."}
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
                                    <Button variant="outline" size="sm" onClick={handleDownload} className="h-8">
                                        <Download className="h-4 w-4 mr-2" />
                                        Download
                                    </Button>
                                )}
                            </div>
                        </CardHeader>

                        <CardContent className="flex-1 p-0 overflow-hidden relative bg-zinc-100/50">
                            {generatedCode ? (
                                <>
                                    {viewMode === "preview" ? (
                                        <iframe
                                            key={generatedCode.length + "-" + Date.now()} // Force refresh on every render
                                            srcDoc={generatedCode}
                                            className="w-full h-full border-0"
                                            title="Preview"
                                            sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
                                        />
                                    ) : (
                                        <div className="relative w-full h-full overflow-auto bg-zinc-950 p-4 text-xs text-zinc-300 font-mono">
                                            <pre>{generatedCode}</pre>
                                        </div>
                                    )}

                                    {/* Modification Bar (Floating at bottom) */}
                                    {viewMode === "preview" && (
                                        <div className="absolute bottom-4 left-4 right-4 z-20">
                                            <div className="bg-white/90 backdrop-blur-sm border border-zinc-200 shadow-lg p-2 rounded-xl flex gap-2 items-center ring-1 ring-zinc-900/5">
                                                <div className="pl-3 text-zinc-400">
                                                    <Wand2 className="h-4 w-4" />
                                                </div>
                                                <input
                                                    className="flex-1 bg-transparent border-none text-sm focus:ring-0 placeholder:text-zinc-400 text-zinc-800"
                                                    placeholder="Describe changes (e.g., 'Make the button red', 'Add a footer')..."
                                                    value={modificationPrompt}
                                                    onChange={(e) => setModificationPrompt(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleModify()}
                                                    disabled={isModifying}
                                                />
                                                <Button
                                                    size="sm"
                                                    onClick={handleModify}
                                                    disabled={isModifying || !modificationPrompt}
                                                    className="rounded-lg bg-black text-white hover:bg-zinc-800 h-8 px-4"
                                                >
                                                    {isModifying ? <Loader2 className="animate-spin h-3 w-3" /> : "Refine"}
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </>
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
