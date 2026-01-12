import { NextResponse } from "next/server";
import crypto from "crypto";

const PAYU_KEY = "REMOVED_PAYU_KEY";
const PAYU_SALT = "REMOVED_PAYU_SALT";

export async function POST(req: Request) {
    try {
        const { txnid, amount, productinfo, firstname, email } = await req.json();

        if (!txnid || !amount || !productinfo || !firstname || !email) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Hash Sequence: key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||salt
        const hashString = `${PAYU_KEY}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${PAYU_SALT}`;

        const hash = crypto.createHash("sha512").update(hashString).digest("hex");

        return NextResponse.json({ hash, key: PAYU_KEY });
    } catch (error) {
        console.error("Hash Generation Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
