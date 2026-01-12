
import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const status = formData.get("status") as string;
        const txnid = formData.get("txnid") as string;
        const amount = formData.get("amount") as string;
        const productinfo = formData.get("productinfo") as string;
        const firstname = formData.get("firstname") as string;
        const email = formData.get("email") as string;
        const udf1 = formData.get("udf1") as string; // We can use this for user_id if needed, but email is safer lookup if authenticated
        // PayU sends a hash that we MUST verify
        const hash = formData.get("hash") as string;
        const key = process.env.NEXT_PUBLIC_PAYU_KEY;
        const salt = process.env.PAYU_SALT;

        if (status === "success") {
            // Verify Hash
            // sequence: salt|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key
            const hashString = `${salt}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${key}`;
            const calHash = crypto.createHash("sha512").update(hashString).digest("hex");

            if (calHash !== hash) {
                console.error("Hash Mismatch! Potential Tampering.");
                console.error("Calculated:", calHash);
                console.error("Received:", hash);
                return NextResponse.json({ error: "Invalid integrity check" }, { status: 400 });
            }

            // Update User Credits
            const supabase = await createClient();

            // Determine credits based on Amount
            let creditsToAdd = 0;
            let newPlan = "free";
            let projectLimitUpdate = 0; // 0 means no change, or strictly add/set
            let setUnlimited = false;

            const amt = parseFloat(amount);

            if (amt >= 2000 && amt < 5000) {
                creditsToAdd = 25;
                newPlan = "starter";
                projectLimitUpdate = 5; // Add 5 projects
            } else if (amt >= 5000 && amt < 15000) {
                creditsToAdd = 100;
                newPlan = "pro";
                setUnlimited = true;
            } else if (amt >= 15000) {
                creditsToAdd = 500;
                newPlan = "business";
                setUnlimited = true;
            }

            if (creditsToAdd > 0) {
                const { data: profile } = await supabase.from("profiles").select("*").eq("email", email).single();

                if (profile) {
                    const updates: any = {
                        credits: (profile.credits || 0) + creditsToAdd,
                        plan_type: newPlan,
                    };

                    if (setUnlimited) {
                        updates.generations_limit = 1000000; // Unlimited
                    } else if (projectLimitUpdate > 0) {
                        // Only add if not already unlimited (or very high)
                        if (profile.generations_limit < 100000) {
                            updates.generations_limit = profile.generations_limit + projectLimitUpdate;
                        }
                    }

                    await supabase
                        .from("profiles")
                        .update(updates)
                        .eq("id", profile.id);
                }
            }

            return NextResponse.redirect(new URL("/payment/success", req.url), 303);
        } else {
            return NextResponse.redirect(new URL("/payment/failure", req.url), 303);
        }
    } catch (error) {
        console.error("Payment Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
