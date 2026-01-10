import { SiteHeader } from "@/components/site-header";

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-black text-white selection:bg-zinc-800">
            <SiteHeader />
            <div className="container mx-auto py-12 px-4 max-w-4xl prose prose-invert">
                <h1>Terms of Service</h1>
                <p>Last updated: {new Date().toLocaleDateString()}</p>

                <div className="bg-red-900/20 border border-red-900 p-4 rounded-lg my-6">
                    <h3 className="text-red-400 mt-0">Refund Policy</h3>
                    <p className="mb-0 text-red-200">
                        We maintain a strict <strong>NO REFUND POLICY</strong>.
                        We provide a free tier so you can test the generation quality before upgrading.
                        Once a subscription is purchased, no refunds will be issued under any circumstances.
                    </p>
                </div>

                <h2>1. Acceptance of Terms</h2>
                <p>By accessing or using our service, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the service.</p>

                <h2>2. Accounts</h2>
                <p>When you create an account with us, you must provide us information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms.</p>

                <h2>3. Intellectual Property</h2>
                <p>The Service and its original content, features and functionality are and will remain the exclusive property of 100StackGrid and its licensors.</p>

                <h2>4. Termination</h2>
                <p>We may terminate or suspend access to our Service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
            </div>
        </div>
    );
}
