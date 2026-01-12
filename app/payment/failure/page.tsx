import Link from "next/link";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function PaymentFailurePage() {
    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
            <div className="max-w-md text-center space-y-6">
                <div className="flex justify-center">
                    <XCircle className="h-24 w-24 text-red-500" />
                </div>
                <h1 className="text-4xl font-bold">Payment Failed</h1>
                <p className="text-zinc-400 text-lg">
                    Something went wrong with the transaction. No charges were made.
                </p>
                <div className="pt-4 flex gap-4">
                    <Link href="/pricing" className="w-full">
                        <Button variant="outline" className="w-full border-zinc-800 text-white hover:bg-zinc-900">
                            Try Again
                        </Button>
                    </Link>
                    <Link href="/" className="w-full">
                        <Button className="w-full bg-white text-black hover:bg-zinc-200">
                            Dashboard
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
