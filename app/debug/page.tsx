"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

export default function DebugPage() {
    const [status, setStatus] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/debug-env")
            .then((res) => res.json())
            .then((data) => {
                setStatus(data);
                setLoading(false);
            })
            .catch((err) => {
                setStatus({ error: err.message });
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="min-h-screen bg-black text-white p-8 font-mono">
            <h1 className="text-2xl font-bold mb-6 text-red-500">Deployment Debugger</h1>

            <div className="space-y-4 max-w-xl border border-zinc-800 p-6 rounded bg-zinc-900">
                <div>
                    <strong className="text-zinc-400">Node Environment:</strong>
                    <div className="text-xl">{status?.nodeEnv || 'Unknown'}</div>
                </div>

                <div className="border-t border-zinc-800 my-4"></div>

                <div>
                    <strong className="text-zinc-400">GOOGLE_GEMINI_API_KEY:</strong>
                    <div className={status?.hasGemini ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                        {status?.hasGemini ? "✅ LOADED" : "❌ MISSING / UNDEFINED"}
                    </div>
                    {status?.hasGemini && <div className="text-xs text-zinc-500 mt-1">Length: {status.geminiLength} chars</div>}
                </div>

                <div className="border-t border-zinc-800 my-4"></div>

                <div>
                    <strong className="text-zinc-400">NEXT_PUBLIC_SUPABASE_URL:</strong>
                    <div className={status?.hasSupabaseUrl ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                        {status?.hasSupabaseUrl ? "✅ LOADED" : "❌ MISSING"}
                    </div>
                </div>

                <div>
                    <strong className="text-zinc-400">NEXT_PUBLIC_SUPABASE_ANON_KEY:</strong>
                    <div className={status?.hasSupabaseKey ? "text-green-500 font-bold" : "text-red-500 font-bold"}>
                        {status?.hasSupabaseKey ? "✅ LOADED" : "❌ MISSING"}
                    </div>
                </div>

                <div className="border-t border-zinc-800 my-4"></div>

                <div>
                    <strong className="text-zinc-400">Detected Environment Keys:</strong>
                    <div className="mt-2 p-2 bg-zinc-950 rounded text-xs text-zinc-500 max-h-60 overflow-y-auto font-mono whitespace-pre-wrap break-all">
                        {status?.availableKeys?.join(", ") || "No keys detected"}
                    </div>
                </div>

                <div className="mt-8 p-4 bg-zinc-950 text-xs text-zinc-500 rounded">
                    If any of these checkmarks are RED (❌), you must add them in Hostinger &rarr; Dashboard &rarr; Environment Variables.
                </div>
            </div>
        </div>
    );
}
