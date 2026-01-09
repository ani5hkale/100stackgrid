import LoginForm from "@/components/auth/login-form";

export const dynamic = "force-dynamic";

export default function LoginPage() {
    return (
        <div className="flex h-screen items-center justify-center bg-zinc-50 dark:bg-black px-4">
            <LoginForm />
        </div>
    );
}
