export default function PrivacyPage() {
    return (
        <div className="container max-w-3xl mx-auto py-20 px-4 prose prose-zinc dark:prose-invert">
            <h1 className="text-3xl font-bold tracking-tight mb-8">Privacy Policy</h1>

            <section className="space-y-4 mb-8">
                <h2 className="text-xl font-semibold">1. Information Collection</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                    We collect information you provide directly to us when you create an account, generate tools, or communicate with us.
                    This includes your email address, billing information, and the content of the tools you generate.
                </p>
            </section>

            <section className="space-y-4 mb-8">
                <h2 className="text-xl font-semibold">2. Use of Information</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                    We use your information to provide, maintain, and improve our services, process transactions, and communicate with you.
                </p>
            </section>

            <section className="space-y-4 mb-8">
                <h2 className="text-xl font-semibold">3. Data Security</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                    We implement reasonable security measures to protect your information. However, no method of transmission over the Internet is 100% secure.
                </p>
            </section>

            <section className="space-y-4 mb-8">
                <h2 className="text-xl font-semibold">4. Contact Us</h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                    If you have questions about this Privacy Policy, please contact us at <a href="mailto:support@100stackgrid.com" className="underline">support@100stackgrid.com</a>.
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
