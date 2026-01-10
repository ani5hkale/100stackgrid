import { SiteHeader } from "@/components/site-header";

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-black text-white selection:bg-zinc-800">
            <SiteHeader />
            <div className="container mx-auto py-12 px-4 max-w-4xl prose prose-invert">
                <h1>Privacy Policy</h1>
                <p>Last updated: {new Date().toLocaleDateString()}</p>

                <h2>1. Information We Collect</h2>
                <p>We collect information you provide directly to us, such as when you create an account, subscribe to our newsletter, or contact us for support.</p>

                <h2>2. How We Use Your Information</h2>
                <p>We use the information we collect to provide, maintain, and improve our services, including to process transactions and send you related information.</p>

                <h2>3. Data Security</h2>
                <p>We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction.</p>

                <h2>4. Contact Us</h2>
                <p>If you have questions about this Privacy Policy, please contact us at support@100stackgrid.com.</p>
            </div>
        </div>
    );
}
