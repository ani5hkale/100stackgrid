import { NextResponse } from "next/server";

export async function GET() {
    const gemini = process.env.GOOGLE_GEMINI_API_KEY;
    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    return NextResponse.json({
        nodeEnv: process.env.NODE_ENV,
        hasGemini: !!gemini && gemini.length > 0,
        geminiLength: gemini ? gemini.length : 0,
        hasSupabaseUrl: !!sbUrl,
        hasSupabaseKey: !!sbKey,
        availableKeys: Object.keys(process.env).sort(),
    });
}
