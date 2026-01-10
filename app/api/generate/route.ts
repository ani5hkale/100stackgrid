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

        // Check usage limits
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("subscription_tier, generations_count, generations_limit")
            .eq("id", user.id)
            .single();

        if (profileError && profileError.code !== 'PGRST116') { // PGRST116 is "Row not found"
            console.error("Profile Fetch Error:", profileError);
        }

        if (profile) {
            // Logic: Check against dynamic limit
            const limit = profile.generations_limit || 1;
            if (profile.generations_count >= limit) {
                return NextResponse.json(
                    { error: `Limit reached (${limit} projects). Please upgrade to create more.`, limitReached: true },
                    { status: 403 }
                );
            }
        }

        const { idea, name, logo } = await req.json();

        if (!idea || !name) {
            return NextResponse.json(
                { error: "Idea and Name are required" },
                { status: 400 }
            );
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

        const prompt = `
      ${SYSTEM_PROMPT}

      **App Name**: ${name}
      **Logo URL**: ${logo || "None (use text)"}
      **Idea/Description**: ${idea}
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        text = text.replace(/^```html\s*/, "").replace(/\s*```$/, "");

        // Increment usage count logic AND save app
        if (profile) {
            const { error: updateError } = await supabase
                .from("profiles")
                .update({ generations_count: profile.generations_count + 1 })
                .eq("id", user.id);

            if (updateError) console.error("Failed to update count", updateError);

            // Access Name from request
            const { error: saveError } = await supabase
                .from("generated_apps")
                .insert({
                    user_id: user.id,
                    name: name,
                    prompt: idea,
                    code: text
                });

            if (saveError) {
                console.error("Failed to save app", saveError);
            } else {
                return NextResponse.json({ html: text, saved: true });
            }

        } else {
            // Self-healing if profile missing (should rarely happen with trigger)
            const { error: insertError } = await supabase
                .from("profiles")
                .insert({ id: user.id, email: user.email, generations_count: 1, generations_limit: 1 });
            if (insertError) console.error("Failed to create missing profile", insertError);
        }

        return NextResponse.json({ html: text, saved: false });
    } catch (error: any) {
        console.error("Gemini API Error:", error);
        const errorMessage = error.message || "Failed to generate app";

        // Fallback to Mock if API failure
        if (errorMessage.includes("404") || errorMessage.includes("FetchError") || errorMessage.includes("API")) {
            console.warn("Returning Mock Response due to API failure");
            return NextResponse.json({
                html: `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ROI Calculator (Mock)</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style> body { font-family: 'Inter', sans-serif; } </style>
</head>
<body class="bg-zinc-50 min-h-screen flex items-center justify-center p-4">
    <div class="max-w-md w-full bg-white border border-zinc-200 rounded-lg shadow-sm p-6" x-data="{ investment: 1000, returnVal: 1200 }">
        <div class="mb-6">
            <h1 class="text-xl font-bold text-zinc-900">ROI Calculator</h1>
            <p class="text-sm text-zinc-500">Calculate your return on investment.</p>
            <div class="mt-2 bg-orange-100 text-orange-800 text-xs p-2 rounded border border-orange-200">
                Mock Mode Active: Real AI generation failed (API Key Issue).
            </div>
        </div>
        
        <div class="space-y-4">
            <div>
                <label class="block text-sm font-medium text-zinc-700 mb-1">Investment Amount ($)</label>
                <input type="number" x-model.number="investment" class="w-full border border-zinc-200 rounded-md px-3 py-2 focus:ring-2 focus:ring-zinc-900 focus:outline-none">
            </div>
            
            <div>
                <label class="block text-sm font-medium text-zinc-700 mb-1">Returned Amount ($)</label>
                <input type="number" x-model.number="returnVal" class="w-full border border-zinc-200 rounded-md px-3 py-2 focus:ring-2 focus:ring-zinc-900 focus:outline-none">
            </div>
            
            <div class="pt-4 border-t border-zinc-100">
                <div class="flex justify-between items-center">
                    <span class="text-sm font-medium text-zinc-600">ROI:</span>
                    <span class="text-2xl font-bold text-zinc-900" x-text="(((returnVal - investment) / investment) * 100).toFixed(2) + '%'"></span>
                </div>
                <div class="flex justify-between items-center mt-2">
                    <span class="text-sm font-medium text-zinc-600">Profit:</span>
                    <span class="text-lg font-semibold text-green-600" x-text="'$' + (returnVal - investment).toFixed(2)"></span>
                </div>
            </div>
        </div>
        <script>lucide.createIcons();</script>
    </div>
</body>
</html>
             `
            });
        }

        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        );
    }
}
