const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load .env.local manually
const envPath = path.join(process.cwd(), '.env.local');
let apiKey = process.env.GOOGLE_GEMINI_API_KEY;

if (!apiKey && fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/GOOGLE_GEMINI_API_KEY=(.*)/);
    if (match) {
        apiKey = match[1].trim().replace(/^["']|["']$/g, ''); // Remove quotes if present
    }
}

if (!apiKey) {
    console.error("❌ GOOGLE_GEMINI_API_KEY not found in environment or .env.local");
    process.exit(1);
}

// console.log("🔑 API Key found (starts with):", apiKey.substring(0, 8) + "...");

const genAI = new GoogleGenerativeAI(apiKey);

async function testModel(modelName) {
    console.log(`\n🧪 Testing model: ${modelName}...`);
    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello, are you working?");
        const response = await result.response;
        console.log(`✅ Success! Response: ${response.text()}`);
        return true;
    } catch (error) {
        console.error(`❌ Failed: ${error.message}`);
        // Log status if available
        if (error.response) {
            console.error(`   Status: ${error.response.status}`);
            console.error(`   Status Text: ${error.response.statusText}`);
        }
        return false;
    }
}

async function runTests() {
    const modelsToTest = [
        "gemini-2.0-flash-exp",
        "gemini-1.5-flash",
        "gemini-1.5-pro",
        "gemini-pro"
    ];

    console.log("🚀 Starting Gemini API Diagnostics...");

    let hasSuccess = false;
    for (const model of modelsToTest) {
        if (await testModel(model)) {
            hasSuccess = true;
            console.log(`\n🎉 WORKING MODEL FOUND: ${model}`);
            break; // Stop after first success if you just want to find ONE working model
        }
    }

    if (!hasSuccess) {
        console.error("\n💥 All models failed. Please check your API key, billing status, or region availability.");
    }
}

runTests();
