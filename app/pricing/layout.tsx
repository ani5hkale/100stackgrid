import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Pricing",
    description: "Simple, transparent pricing for 100StackGrid. Start for free and upgrade as you scale.",
};

export default function PricingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
