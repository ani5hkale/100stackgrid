import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

const SYSTEM_PROMPT = `
You are an expert Frontend Developer and UI/UX Designer specializing in the "Vercel/Geist" design aesthetic.
Your task is to build a fully functional, Single Page Application (SPA) based on the user's idea.

### OUTPUT FORMAT
Return strictly ONLY the raw HTML code. Do not wrap it in markdown code blocks like \`\`\`html. 
The output must start with <!DOCTYPE html> and end with </html>.

### TECH STACK
1.  **HTML5**: Single file.
2.  **Tailwind CSS**: Use CDN: <script src="https://cdn.tailwindcss.com"></script>
3.  **Alpine.js**: Use CDN: <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
4.  **Icons**: Use Lucide Icons via CDN (unpkg) or SVG icons directly. Preferred: <script src="https://unpkg.com/lucide@latest"></script> and then \`lucide.createIcons()\` at the end of body.

### DESIGN RULES (STRICT VERCEL/GEIST AESTHETIC)
1.  **Typography**: Use 'Inter' font via Google Fonts.
    - \`<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">\`
    - Body font-family: 'Inter', sans-serif.
2.  **Color Palette**:
    - **Background**: \`bg-white\` (main), \`bg-zinc-50\` (subtle backgrounds/sections).
    - **Text**: \`text-zinc-900\` (headings), \`text-zinc-500\` (subtext/labels).
    - **Borders**: \`border-zinc-200\`.
    - **Accents**: Black (\`bg-zinc-900\`) for primary actions.
3.  **Components**:
    - **Buttons**: \`bg-zinc-900 text-white hover:bg-zinc-800 rounded-md px-4 py-2 text-sm font-medium transition-colors\`.
    - **Cards**: \`bg-white border border-zinc-200 rounded-lg shadow-sm p-6\`.
    - **Inputs**: \`border border-zinc-200 rounded-md px-3 py-2 focus:ring-2 focus:ring-zinc-900 focus:outline-none w-full\`.
4.  **Layout**:
    - Clean, minimalist.
    - Lots of whitespace.
    - Centered content container (max-w-screen-md or lg).

### LOGIC RULES
1.  **Functionality**: The app MUST work. 
    - Calculators must calculate. 
    - Generators must generate.
    - To-do lists must add/remove.
2.  **State Management**: Use Alpine.js \`x-data\`.
    - Example: \`<div x-data="{ count: 0 }">...</div>\`
3.  **Completeness**: Do NOT use placeholders like "Functionality here". Write the actual logic.

### USER REQUEST
`;

export async function POST(req: Request) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            console.error("Auth Error:", authError);
            return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
        }

        // Check credits
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("credits, plan_type, generations_count")
            .eq("id", user.id)
            .single();

        if (profileError && profileError.code !== 'PGRST116') {
            console.error("Profile Fetch Error:", profileError);
        }

        // Default to 5 credits if profile not found/updated yet (optimistic)
        const credits = profile?.credits ?? 5;

        // Strict Check: Block if 0 credits
        if (credits <= 0) {
            return NextResponse.json(
                { error: "You have 0 credits remaining. Please upgrade to continue.", limitReached: true },
                { status: 403 }
            );
        }

        let { idea, name, logo, action, previousCode } = await req.json();

        // Decode Base64 previousCode if action is modify
        if (action === 'modify' && previousCode) {
            try {
                const buffer = Buffer.from(previousCode, 'base64');
                previousCode = buffer.toString('utf-8');
                console.log("Modify Request: Decoded previousCode length:", previousCode.length);
            } catch (e) {
                console.error("Failed to decode previousCode", e);
                return NextResponse.json({ error: "Invalid code encoding" }, { status: 400 });
            }
        } else if (action === 'modify') {
            console.warn("Modify Request: MISSING previousCode payload");
        }

        // Validate Inputs
        if (!idea && action !== 'modify') {
            return NextResponse.json({ error: "Idea is required" }, { status: 400 });
        }
        if (action === 'modify' && !previousCode) {
            return NextResponse.json({ error: "Previous code required for modification" }, { status: 400 });
        }

        const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: "Gemini API Key not configured" },
                { status: 500 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

        let prompt = "";
        if (action === "modify") {
            prompt = `
            ${SYSTEM_PROMPT}

            **TASK**: The user wants to MODIFY the following existing application code.
            **EXISTING CODE**:
            ${previousCode}

            **MODIFICATION REQUEST**: ${idea}

            **INSTRUCTIONS**:
            - You are modifying an specific existing file.
            - Return the COMPLETE updated HTML code.
            - IMPLEMENT the requested changes immediately.
            - Do not just add comments, write the actual code.
            - Keep existing functionality unless asked to remove.
            `;
        } else {
            prompt = `
            ${SYSTEM_PROMPT}
    
            **App Name**: ${name || "App"}
            **Logo URL**: ${logo || "None (use text)"}
            **Idea/Description**: ${idea}
            `;
        }

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        text = text.replace(/^```html\s*/, "").replace(/\s*```$/, "");

        // Deduct Credit & Save App
        if (profile) {
            // Deduct 1 credit
            const { error: updateError } = await supabase.rpc('deduct_credit', { user_id: user.id, cost: 1 });

            // Fallback if RPC doesn't exist yet (manual update)
            if (updateError) {
                console.warn("RPC deduct_credit failed, trying manual update", updateError);
                await supabase
                    .from("profiles")
                    .update({
                        credits: Math.max(0, credits - 1),
                        generations_count: (profile.generations_count || 0) + 1 // maintain legacy counter too
                    })
                    .eq("id", user.id);
            }

            // Save App
            const { error: saveError } = await supabase
                .from("generated_apps")
                .insert({
                    user_id: user.id,
                    name: name || (action === 'modify' ? "Modified App" : "Untitled"),
                    prompt: idea,
                    code: text
                });

            if (saveError) {
                console.error("Failed to save app", saveError);
            } else {
                return NextResponse.json({ html: text, saved: true, credits: credits - 1 });
            }

        } else {
            // Create profile if missing
            await supabase.from("profiles").insert({ id: user.id, email: user.email, credits: 4 }); // 5 - 1 = 4
        }

        return NextResponse.json({ html: text, saved: false, credits: credits - 1 });

    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to generate app" },
            { status: 500 }
        );
    }
}

