import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: "No user" });

    // Try to insert a dummy app
    const { data, error } = await supabase.from("generated_apps").insert({
        user_id: user.id,
        name: "Debug App",
        prompt: "Debug prompt",
        code: "<html>Debug</html>"
    }).select();

    return NextResponse.json({
        user_id: user.id,
        insert_error: error,
        inserted_data: data
    });
}
