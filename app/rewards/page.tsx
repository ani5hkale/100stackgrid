"use client";

import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { CheckCircle2, Loader2, DollarSign, Trophy, Globe } from "lucide-react";
import Link from "next/link";

export default function RewardsPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const supabase = createClient();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        platform: "",
        profile_url: "",
        pitch: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const { error } = await supabase.from('promoters').insert([
            {
                name: formData.name,
                email: formData.email,
                platform: formData.platform,
                profile_url: formData.profile_url,
                pitch: formData.pitch
            }
        ]);

        setIsLoading(false);

        if (error) {
            alert("Error submitting application: " + error.message);
        } else {
            setIsSuccess(true);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-zinc-800">
            <SiteHeader />

            <main className="max-w-4xl mx-auto px-6 py-12">
                <div className="text-center space-y-4 mb-16">
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
                        Content Reward Program
                    </h1>
                    <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
                        Join our network of creators. Promote 100StackGrid and earn rewards, exclusive access, and cash bonuses.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                        <DollarSign className="h-8 w-8 text-green-400 mb-4" />
                        <h3 className="text-xl font-bold mb-2">Earn Cash</h3>
                        <p className="text-zinc-400 text-sm">Get paid for every paying user you refer. Competitive commission rates for top performers.</p>
                    </div>
                    <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                        <Trophy className="h-8 w-8 text-yellow-400 mb-4" />
                        <h3 className="text-xl font-bold mb-2">Exclusive Access</h3>
                        <p className="text-zinc-400 text-sm">Get early access to new AI models and features before they go public.</p>
                    </div>
                    <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800">
                        <Globe className="h-8 w-8 text-blue-400 mb-4" />
                        <h3 className="text-xl font-bold mb-2">Global Reach</h3>
                        <p className="text-zinc-400 text-sm">We feature our top promoters on our main site, giving you exposure to thousands of users.</p>
                    </div>
                </div>

                <Card className="bg-zinc-900 border-zinc-800 text-white">
                    {isSuccess ? (
                        <div className="p-12 text-center space-y-6">
                            <div className="h-20 w-20 bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle2 className="h-10 w-10 text-green-500" />
                            </div>
                            <h2 className="text-2xl font-bold">Application Received!</h2>
                            <p className="text-zinc-400">
                                Thanks for your interest, {formData.name}. We'll review your profile and get back to you at {formData.email} shortly.
                            </p>
                            <Link href="/">
                                <Button className="mt-4 bg-white text-black hover:bg-zinc-200">Back to Home</Button>
                            </Link>
                        </div>
                    ) : (
                        <>
                            <CardHeader>
                                <CardTitle>Apply Now</CardTitle>
                                <CardDescription className="text-zinc-400">Fill out the form below to get started.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Full Name</label>
                                            <Input
                                                required
                                                placeholder="Anish Kale"
                                                className="bg-zinc-950 border-zinc-800 focus-visible:ring-white"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Email Address</label>
                                            <Input
                                                required
                                                type="email"
                                                placeholder="you@example.com"
                                                className="bg-zinc-950 border-zinc-800 focus-visible:ring-white"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Primary Platform</label>
                                            <select
                                                className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                value={formData.platform}
                                                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                                                required
                                            >
                                                <option value="" disabled>Select a platform</option>
                                                <option value="YouTube">YouTube</option>
                                                <option value="Instagram">Instagram</option>
                                                <option value="TikTok">TikTok</option>
                                                <option value="Twitter/X">Twitter / X</option>
                                                <option value="Blog/Newsletter">Blog / Newsletter</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Profile URL</label>
                                            <Input
                                                required
                                                placeholder="https://..."
                                                className="bg-zinc-950 border-zinc-800 focus-visible:ring-white"
                                                value={formData.profile_url}
                                                onChange={(e) => setFormData({ ...formData, profile_url: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Why do you want to join?</label>
                                        <textarea
                                            className="flex min-h-[100px] w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm ring-offset-background placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            placeholder="Tell us about your audience..."
                                            value={formData.pitch}
                                            onChange={(e) => setFormData({ ...formData, pitch: e.target.value })}
                                        />
                                    </div>

                                    <Button type="submit" className="w-full bg-white text-black hover:bg-zinc-200" disabled={isLoading}>
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Submitting...
                                            </>
                                        ) : (
                                            "Submit Application"
                                        )}
                                    </Button>
                                </form>
                            </CardContent>
                        </>
                    )}
                </Card>
            </main>
        </div>
    );
}
