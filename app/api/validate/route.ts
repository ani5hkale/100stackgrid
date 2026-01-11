import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

const VALIDATION_PROMPT = `
You are a brutal but helpful Y Combinator partner. Your job is to validate startup ideas before the founder writes a single line of code.
Analyze the following idea based on 3 criteria:
1. Problem: Is it a real, painful problem?
2. Target User: Is the audience specific and accessible?
3. Distribution: Is the plan to get the first 10 users realistic?

Input:
- App Idea: {idea}
- Problem: {problem}
- Target User: {targetUser}
- First 10 Users Strategy: {distribution}

Output strictly in JSON format:
{
  "score": number (0-100),
  "feedback": "string (Short, punchy summary of why it will fail or succeed)",
  "analysis": {
    "problem": "string (critique)",
    "market": "string (critique)",
    "distribution": "string (critique)"
  }
}
Do not use markdown code blocks. Just raw JSON.
`;

export async function POST(req: Request) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { idea, problem, targetUser, distribution } = await req.json();

        if (!idea || !problem || !targetUser || !distribution) {
            return NextResponse.json({ error: "All fields are required" }, { status: 400 });
        }

        const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: "API Config Error" }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

        const formattedPrompt = VALIDATION_PROMPT
            .replace("{idea}", idea)
            .replace("{problem}", problem)
            .replace("{targetUser}", targetUser)
            .replace("{distribution}", distribution);

        const result = await model.generateContent(formattedPrompt);
        const response = await result.response;
        let text = response.text();

        // Clean markdown if present
        text = text.replace(/^```json\s*/, "").replace(/\s*```$/, "");

        return NextResponse.json(JSON.parse(text));

    } catch (error: any) {
        console.error("Validation API Error:", error);
        return NextResponse.json({ error: error.message || "Validation failed" }, { status: 500 });
    }
}
