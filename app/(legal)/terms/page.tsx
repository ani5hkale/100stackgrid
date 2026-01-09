export default function TermsPage() {
    return (
        <div className="container max-w-3xl mx-auto py-20 px-4 prose prose-zinc dark:prose-invert">
            <h1 className="text-3xl font-bold tracking-tight mb-8">Terms of Service</h1>

            <section className="space-y-4 mb-8">
                <h2 className="text-xl font-semibold">1. Acceptance of Terms</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                    By accessing and using 100stackgrid.com ("The Service"), you accept and agree to be bound by the terms and provision of this agreement.
                </p>
            </section>

            <section className="space-y-4 mb-8">
                <h2 className="text-xl font-semibold">2. Service Description</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                    The Service provides AI-powered tools to generate Single Page Applications (SPAs). Users are entitled to generate 1 (one) website for free.
                </p>
            </section>

            <section className="space-y-4 mb-8">
                <h2 className="text-xl font-semibold">3. Subscriptions and Payments</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                    After the initial free generation, continued access to The Service requires a paid subscription. The available plans are:
                </p>
                <ul className="list-disc pl-5 text-zinc-600 dark:text-zinc-400 space-y-2">
                    <li><strong>Monthly:</strong> ₹2,000 INR</li>
                    <li><strong>Quarterly (3 Months):</strong> ₹5,000 INR</li>
                    <li><strong>Yearly:</strong> ₹15,000 INR</li>
                </ul>
            </section>

            <section className="space-y-4 mb-8 border-l-4 border-red-500 pl-4 bg-red-50 dark:bg-red-900/10 py-2">
                <h2 className="text-xl font-bold text-red-700 dark:text-red-400">4. Refund Policy</h2>
                <p className="text-zinc-900 dark:text-zinc-100 font-medium">
                    STRICT NO REFUND POLICY.
                </p>
                <p className="text-zinc-700 dark:text-zinc-300">
                    All payments are final. Once a subscription is purchased, no refunds will be issued under any circumstances.
                    The user acknowledges that they have tested the service through the free usage tier before making a purchase decision.
                </p>
            </section>

            <section className="space-y-4 mb-8">
                <h2 className="text-xl font-semibold">5. User Conduct</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                    You agree not to use the Service for any unlawful or prohibited activities.
                </p>
            </section>

            <div className="mt-12 pt-8 border-t border-zinc-200">
                <p className="text-sm text-zinc-500">
                    Last updated: {new Date().toLocaleDateString()}
                </p>
            </div>
        </div>
    );
}
