"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { SiteHeader } from "@/components/site-header";

const plans = [
    {
        name: "Starter",
        priceINR: "₹2,000",
        priceUSD: "$25",
        valueINR: 2000,
        valueUSD: 25,
        frequency: "/ 25 Cr + 5 Proj",
        description: "Perfect for testing the waters.",
        features: ["25 AI Prompts", "Create 5 Projects", "Download source code", "Basic support"],
        recommended: false,
    },
    {
        name: "Pro",
        priceINR: "₹5,000",
        priceUSD: "$60",
        valueINR: 5000,
        valueUSD: 60,
        frequency: "/ 100 Cr + Unltd",
        description: "For serious builders.",
        features: ["100 AI Prompts", "Unlimited Projects", "Download source code", "Priority support", "Commercial license"],
        recommended: true,
    },
    {
        name: "Business",
        priceINR: "₹15,000",
        priceUSD: "$180",
        valueINR: 15000,
        valueUSD: 180,
        frequency: "/ 500 Cr + Unltd",
        description: "Scale your empire.",
        features: ["500 AI Prompts", "Unlimited Projects", "Download source code", "Priority support", "Commercial license", "Direct developer access"],
        recommended: false,
    },
    {
        name: "Custom AI Site",
        priceINR: "Custom",
        priceUSD: "Custom",
        frequency: "",
        description: "Tailored to your specific needs.",
        features: ["Fully custom development", " Dedicated account manager", "White-label options", "On-premise deployment"],
        recommended: false,
        customAction: true,
    },
];

export default function PricingPage() {
    const [currency, setCurrency] = useState<"INR" | "USD">("INR");
    const [user, setUser] = useState<any>(null);
    const [processingPlan, setProcessingPlan] = useState<string | null>(null);

    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        getUser();
    }, [supabase]);

    const toggleCurrency = (c: "INR" | "USD") => {
        setCurrency(c);
    };

    const getPrice = (plan: any) => {
        if (currency === "INR") return plan.priceINR;
        return plan.priceUSD;
    };

    const handleSubscribe = async (plan: any) => {
        if (plan.customAction) {
            window.location.href = "mailto:custom@100stackgrid.com?subject=Inquiry for Custom AI Site";
            return;
        }

        if (!user) {
            toast.error("Please log in to upgrade.");
            router.push("/login");
            return;
        }

        setProcessingPlan(plan.name);
        toast.loading("Redirecting to PayU...");

        try {
            const txnid = "TXN" + Date.now();
            const amount = currency === "INR" ? plan.valueINR : plan.valueUSD;
            const productinfo = plan.name;
            const firstname = user.user_metadata?.full_name || "User";
            const email = user.email!;

            // Get Hash
            const response = await fetch("/api/payment/payu-hash", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ txnid, amount, productinfo, firstname, email })
            });
            const data = await response.json();

            if (data.error) throw new Error(data.error);

            // Construct Form
            const form = document.createElement("form");
            form.method = "POST";
            form.action = "https://test.payu.in/_payment";

            const params = {
                key: data.key,
                txnid: txnid,
                amount: amount,
                productinfo: productinfo,
                firstname: firstname,
                email: email,
                phone: "9999999999",
                surl: `${window.location.origin}/payment/success`,
                furl: `${window.location.origin}/payment/failure`,
                hash: data.hash
            };

            for (const [key, value] of Object.entries(params)) {
                const input = document.createElement("input");
                input.type = "hidden";
                input.name = key;
                input.value = String(value);
                form.appendChild(input);
            }

            document.body.appendChild(form);
            form.submit();

        } catch (error: any) {
            console.error(error);
            toast.error("Payment initiation failed.");
            setProcessingPlan(null);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-zinc-800">
            <SiteHeader />
            <div className="container mx-auto py-20 px-4">
                <div className="text-center space-y-4 mb-8">
                    <h1 className="text-4xl font-bold tracking-tight">Simple, Transparent Pricing (v2)</h1>
                    <p className="text-zinc-400 max-w-2xl mx-auto">
                        Start with one free tool generation. Upgrade to unlock unlimited potential.
                    </p>

                    {/* Currency Toggle */}
                    <div className="flex justify-center mt-8">
                        <div className="bg-zinc-900/50 p-1 rounded-full border border-zinc-800 inline-flex">
                            <button
                                onClick={() => toggleCurrency("INR")}
                                className={cn("px-6 py-2 rounded-full text-sm font-medium transition-all", currency === "INR" ? "bg-white text-black shadow-sm" : "text-zinc-400 hover:text-white")}
                            >
                                🇮🇳 India (INR)
                            </button>
                            <button
                                onClick={() => toggleCurrency("USD")}
                                className={cn("px-6 py-2 rounded-full text-sm font-medium transition-all", currency === "USD" ? "bg-white text-black shadow-sm" : "text-zinc-400 hover:text-white")}
                            >
                                🌎 Global (USD)
                            </button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
                    {plans.map((plan: any) => (
                        <Card key={plan.name} className={cn("relative flex flex-col bg-zinc-900 border-zinc-800 text-white", plan.recommended && "border-white shadow-lg shadow-white/10 scale-105")}>
                            {plan.recommended && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white text-black px-3 py-1 text-xs font-medium rounded-full">
                                    Most Popular
                                </div>
                            )}
                            <CardHeader>
                                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                                <CardDescription className="text-zinc-400">{plan.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <div className="mb-6">
                                    <span className="text-4xl font-bold">{getPrice(plan)}</span>
                                    {plan.frequency && <span className="text-zinc-400">{plan.frequency}</span>}
                                </div>
                                <ul className="space-y-3">
                                    {plan.features.map((feature: string) => (
                                        <li key={feature} className="flex items-center text-sm text-zinc-300">
                                            <Check className="h-4 w-4 mr-2 text-green-400" />
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                            <CardFooter>
                                <Button
                                    className={cn("w-full", plan.recommended ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-800 text-white hover:bg-zinc-700 hover:text-white")}
                                    variant={plan.recommended ? "default" : "outline"}
                                    onClick={() => handleSubscribe(plan)}
                                    disabled={processingPlan === plan.name}
                                >
                                    {plan.customAction ? "Contact Us" : (processingPlan === plan.name ? "Processing..." : (currency === "INR" ? "Get Started" : "Subscribe"))}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
