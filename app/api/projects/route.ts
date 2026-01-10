import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { data: apps, error: dbError } = await supabase
            .from("generated_apps")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (dbError) {
            console.error("Error fetching projects:", dbError);
            return NextResponse.json({ error: dbError.message }, { status: 500 });
        }

        console.log(`[API/projects] User: ${user.id}, Projects Found: ${apps?.length || 0}`);
        return NextResponse.json({ projects: apps || [], user_id: user.id });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
