import { NextResponse } from "next/server";
import JSZip from "jszip";

export async function POST(req: Request) {
    try {
        const { code, name, netlify_token } = await req.json();

        if (!code || !netlify_token) {
            return NextResponse.json({ error: "Missing code or token" }, { status: 400 });
        }

        const safeName = (name || "untitled-project").toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 30);
        const siteName = `${safeName}-${Date.now().toString().slice(-6)}`;

        // 1. Create Site
        const createSiteRes = await fetch("https://api.netlify.com/api/v1/sites", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${netlify_token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: siteName
            })
        });

        if (!createSiteRes.ok) {
            const err = await createSiteRes.json();
            console.error("Netlify Create Site Error:", err);
            return NextResponse.json({ error: "Failed to create site on Netlify. Check your token." }, { status: 400 });
        }

        const siteData = await createSiteRes.json();
        const siteId = siteData.id;

        // 2. Create Zip for Upload
        const zip = new JSZip();
        zip.file("index.html", code);
        const zipContent = await zip.generateAsync({ type: "nodebuffer" });

        // 3. Deploy to Site
        const deployRes = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${netlify_token}`,
                "Content-Type": "application/zip"
            },
            body: zipContent as any
        });

        if (!deployRes.ok) {
            const err = await deployRes.json();
            console.error("Netlify Deploy Error:", err);
            return NextResponse.json({ error: "Failed to upload code to Netlify." }, { status: 500 });
        }

        const deployData = await deployRes.json();

        return NextResponse.json({
            success: true,
            url: siteData.ssl_url || siteData.url,
            admin_url: siteData.admin_url
        });

    } catch (error: any) {
        console.error("Deployment API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
