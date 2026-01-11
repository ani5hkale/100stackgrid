import LoginForm from "@/components/auth/login-form";

import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Login",
    description: "Sign in to 100StackGrid to access your AI tools and builder dashboard.",
};

export const dynamic = "force-dynamic";

export default function LoginPage() {
    return (
        <div className="flex h-screen items-center justify-center bg-zinc-50 dark:bg-black px-4">
            <LoginForm />
        </div>
    );
}
