import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default function PaymentSuccessPage() {
    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
            <div className="max-w-md text-center space-y-6">
                <div className="flex justify-center">
                    <CheckCircle2 className="h-24 w-24 text-green-500" />
                </div>
                <h1 className="text-4xl font-bold">Payment Successful!</h1>
                <p className="text-zinc-400 text-lg">
                    Thank you for upgrading. Your account has been credited with the premium features.
                </p>
                <div className="pt-4">
                    <Link href="/">
                        <Button className="w-full bg-white text-black hover:bg-zinc-200">
                            Go to Dashboard
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
