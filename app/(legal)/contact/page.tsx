import { SiteHeader } from "@/components/site-header";
import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-black text-white selection:bg-zinc-800">
            <SiteHeader />
            <div className="container mx-auto py-12 px-4 max-w-4xl">
                <h1 className="text-4xl font-bold mb-8">Contact Us</h1>

                <div className="space-y-8 text-zinc-300">
                    <div className="flex items-start gap-4">
                        <Mail className="h-6 w-6 mt-1" />
                        <div>
                            <h3 className="font-semibold text-white">Email</h3>
                            <p>support@100stackgrid.com</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <Phone className="h-6 w-6 mt-1" />
                        <div>
                            <h3 className="font-semibold text-white">Phone</h3>
                            <p>+91 8080836602</p>
                        </div>
                    </div>

                    <div className="flex items-start gap-4">
                        <MapPin className="h-6 w-6 mt-1" />
                        <div>
                            <h3 className="font-semibold text-white">Address</h3>
                            <p className="leading-relaxed">
                                Anish Janardan Kale<br />
                                Swaraj Apartment, Flat No. 303,<br />
                                Vrundavan Colony, Azadnagar,<br />
                                Kothrud, Pune, India.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
