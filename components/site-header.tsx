"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { User, LogOut } from "lucide-react";

export function SiteHeader() {
    const [user, setUser] = useState<any>(null);
    const supabase = createClient();

    useEffect(() => {
        const getUser = async () => {
            const { data } = await supabase.auth.getUser();
            setUser(data.user);
        };
        getUser();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        window.location.reload();
    };

    return (
        <nav className="sticky top-0 z-50 flex justify-between items-center py-4 bg-black/50 backdrop-blur-md border-b border-white/10 px-6">
            <Link href="/" className="flex items-center gap-3">
                <img src="/icon.png?v=final" alt="Logo" className="h-8 w-auto" />
                <div className="text-xl font-bold tracking-tighter text-white">100StackGrid</div>
            </Link>

            <div className="flex items-center gap-6">
                <Link href="/pricing" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                    Pricing
                </Link>
                <Link href="/rewards" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                    Rewards
                </Link>
                <Link href="/contact" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
                    Contact
                </Link>

                {user ? (
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-zinc-400 hidden sm:inline-block max-w-[100px] truncate">
                            {user.email}
                        </span>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleSignOut}
                            className="text-zinc-400 hover:text-white hover:bg-zinc-800"
                        >
                            <LogOut className="h-4 w-4" />
                        </Button>
                    </div>
                ) : (
                    <Link href="/login">
                        <Button
                            variant="outline"
                            className="bg-transparent border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-white transition-colors"
                        >
                            Log In
                        </Button>
                    </Link>
                )}
            </div>
        </nav>
    );
}
