"use client";

import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const plans = [
    {
        name: "Starter",
        price: "₹2,000",
        frequency: "/ 5 Projects",
        description: "Perfect for testing the waters.",
        features: ["Create 5 AI Tools", "Download source code", "Basic support", "Commercial license"],
        recommended: false,
    },
    {
        name: "Pro",
        price: "₹5,000",
        frequency: "/ 15 Projects",
        description: "For serious builders.",
        features: ["Create 15 AI Tools", "Download source code", "Priority support", "Commercial license", "Feature requests"],
        recommended: true,
    },
    {
        name: "Business",
        price: "₹15,000",
        frequency: "/ 50 Projects",
        description: "Scale your empire.",
        features: ["Create 50 AI Tools", "Download source code", "Priority support", "Commercial license", "Direct developer access"],
        recommended: false,
    },
    {
        name: "Custom AI Site",
        price: "Custom",
        frequency: "",
        description: "Tailored to your specific needs.",
        features: ["Fully custom development", " Dedicated account manager", "White-label options", "On-premise deployment"],
        recommended: false,
        customAction: true,
    },
];

import { SiteHeader } from "@/components/site-header";

export default function PricingPage() {
    return (
        <div className="min-h-screen bg-black text-white font-sans selection:bg-zinc-800">
            <SiteHeader />
            <div className="container mx-auto py-20 px-4">
                <div className="text-center space-y-4 mb-16">
                    <h1 className="text-4xl font-bold tracking-tight">Simple, Transparent Pricing</h1>
                    <p className="text-zinc-400 max-w-2xl mx-auto">
                        Start with one free tool generation. Upgrade to unlock unlimited potential.
                    </p>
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
                                    <span className="text-4xl font-bold">{plan.price}</span>
                                    <span className="text-zinc-400">{plan.frequency}</span>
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
                                    onClick={() => {
                                        if (plan.customAction) {
                                            window.location.href = "mailto:custom@100stackgrid.com?subject=Inquiry for Custom AI Site";
                                        } else {
                                            window.location.href = `mailto:admin@100stackgrid.com?subject=Upgrade to ${plan.name} Plan`;
                                        }
                                    }}
                                >
                                    {plan.customAction ? "Contact Us" : "Get Started"}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
