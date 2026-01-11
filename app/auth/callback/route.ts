import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get('code')
    const next = searchParams.get('next') ?? '/'

    if (code) {
        const supabase = await createClient()
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) {
            const host = request.headers.get('host');
            const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';

            // Prefer the Host header for the redirect URL to ensure it matches the user's browser URL
            const baseUrl = host ? `${protocol}://${host}` : origin;

            return NextResponse.redirect(`${baseUrl}${next}`);
        }
    }

    // return the user to an error page with instructions
    return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
