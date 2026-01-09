import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone, MapPin, User } from "lucide-react";

export default function ContactPage() {
    return (
        <div className="container max-w-2xl mx-auto py-20 px-4">
            <Card>
                <CardHeader>
                    <CardTitle>Contact Us</CardTitle>
                    <CardDescription>
                        We are here to help. Reach out to us for any inquiries.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center space-x-4">
                        <div className="bg-zinc-100 p-2 rounded-full">
                            <User className="w-5 h-5 text-zinc-900" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Owner</p>
                            <p className="font-semibold">Anish Janardan Kale</p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="bg-zinc-100 p-2 rounded-full">
                            <Mail className="w-5 h-5 text-zinc-900" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Email</p>
                            <a href="mailto:support@100stackgrid.com" className="font-semibold hover:underline">
                                support@100stackgrid.com
                            </a>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="bg-zinc-100 p-2 rounded-full">
                            <Phone className="w-5 h-5 text-zinc-900" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Phone</p>
                            <a href="tel:+918080836602" className="font-semibold hover:underline">
                                +91 8080836602
                            </a>
                        </div>
                    </div>

                    <div className="flex items-start space-x-4">
                        <div className="bg-zinc-100 p-2 rounded-full mt-1">
                            <MapPin className="w-5 h-5 text-zinc-900" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500">Address</p>
                            <p className="font-semibold leading-relaxed">
                                Swaraj Apartment, Flat No. 303,<br />
                                Vrundavan Colony, Azadnagar,<br />
                                Kothrud, Pune, India.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
