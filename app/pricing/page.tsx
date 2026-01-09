"use client";

import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const plans = [
    {
        name: "Monthly",
        price: "₹2,000",
        frequency: "/month",
        description: "Perfect for short-term projects.",
        features: ["Unlimited generations", "Download source code", "Priority support", "Commercial license"],
        recommended: false,
    },
    {
        name: "Quarterly",
        price: "₹5,000",
        frequency: "/3 months",
        description: "Save ₹1,000 compared to monthly.",
        features: ["Unlimited generations", "Download source code", "Priority support", "Commercial license", "Feature requests"],
        recommended: true,
    },
    {
        name: "Yearly",
        price: "₹15,000",
        frequency: "/year",
        description: "Best value for long-term usage.",
        features: ["Unlimited generations", "Download source code", "Priority support", "Commercial license", "Direct developer access"],
        recommended: false,
    },
];

export default function PricingPage() {
    return (
        <div className="container mx-auto py-20 px-4">
            <div className="text-center space-y-4 mb-16">
                <h1 className="text-4xl font-bold tracking-tight">Simple, Transparent Pricing</h1>
                <p className="text-zinc-500 max-w-2xl mx-auto">
                    Start with one free tool generation. Upgrade to unlock unlimited potential.
                    <br />
                    <span className="font-semibold text-red-500">Strict No Refund Policy. Please test the free tier first.</span>
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                {plans.map((plan) => (
                    <Card key={plan.name} className={cn("relative flex flex-col", plan.recommended && "border-zinc-950 shadow-lg scale-105")}>
                        {plan.recommended && (
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-zinc-950 text-white px-3 py-1 text-xs font-medium rounded-full">
                                Most Popular
                            </div>
                        )}
                        <CardHeader>
                            <CardTitle className="text-2xl">{plan.name}</CardTitle>
                            <CardDescription>{plan.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1">
                            <div className="mb-6">
                                <span className="text-4xl font-bold">{plan.price}</span>
                                <span className="text-zinc-500">{plan.frequency}</span>
                            </div>
                            <ul className="space-y-3">
                                {plan.features.map((feature) => (
                                    <li key={feature} className="flex items-center text-sm text-zinc-600">
                                        <Check className="h-4 w-4 mr-2 text-green-600" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" variant={plan.recommended ? "default" : "outline"}>
                                Get Started
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
