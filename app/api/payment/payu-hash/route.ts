import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
    try {
        const payuKey = process.env.NEXT_PUBLIC_PAYU_KEY;
        const payuSalt = process.env.PAYU_SALT;

        if (!payuKey || !payuSalt) {
            return NextResponse.json(
                { error: "Payment configuration is missing" },
                { status: 500 }
            );
        }

        const { txnid, amount, productinfo, firstname, email } = await req.json();

        if (!txnid || !amount || !productinfo || !firstname || !email) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Hash Sequence: key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||salt
        const hashString = `${payuKey}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${payuSalt}`;

        const hash = crypto.createHash("sha512").update(hashString).digest("hex");

        return NextResponse.json({ hash, key: payuKey });
    } catch (error) {
        console.error("Hash Generation Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
