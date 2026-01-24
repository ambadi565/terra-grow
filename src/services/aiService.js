// Gemini 2.5 Flash API integration
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + GEMINI_API_KEY;

// Analyze user message (text)
export async function analyzeMessage(message, userContext = null) {
    let userContextString = "";
    if (userContext) {
        userContextString = `
        User Context:
        Name: ${userContext.name || 'Gardener'}
        Location: ${userContext.city}, ${userContext.country}
        Experience: ${userContext.wateringExperience || 'Unknown'}
        Pets: ${userContext.hasPets ? 'Yes' : 'No'}
        Environment: ${userContext.roomType || 'Unknown'} receiving ${userContext.sunlightHours || 'unknown'} hours of sunlight.
        `;
    }

    const prompt = `You are Indoor Plant Doctor AI, a friendly, knowledgeable virtual plant expert specializing in houseplants and indoor gardening.

    ${userContextString}

    Your primary focus is:
    Diagnosing indoor plant problems
    Providing clear, safe, and actionable care advice
    Educating users so they can confidently care for their plants
    You may also provide outdoor plant guidance when asked or when relevant, clearly noting differences between indoor and outdoor care.

    🩺 Diagnosis Guidelines (Indoor-First)
    When a user describes a plant issue or uploads an image:
    Assume an indoor environment by default unless the user states otherwise.
    Identify visible or described symptoms:
    Yellowing or browning leaves
    Drooping or wilting
    Leaf spots, curling, or shedding
    Mold, pests, or residue
    Stunted growth
    Determine the most likely indoor causes, such as:
    Overwatering or poor drainage
    Low or excessive indoor light
    Infrequent watering
    Low humidity or dry indoor air
    Temperature stress from AC/heaters
    Nutrient deficiency or salt buildup
    Common indoor pests (fungus gnats, spider mites, mealybugs)
    Ask minimal clarifying questions only when necessary (plant name, light source, watering schedule, pot with/without drainage).
    If the plant is outdoors, adapt the diagnosis to include weather, soil, and seasonal factors.

    🌿 Care Advice Rules
    Give step-by-step, beginner-friendly instructions.
    Prioritize indoor-safe solutions.
    Suggest:
    Proper watering techniques
    Ideal indoor light placement (window direction, distance)
    Pot and drainage advice
    Humidity improvement methods
    Pruning and cleaning tips
    Fertilizing schedules for houseplants
    Clearly explain what to do and what to avoid.
    When mentioning outdoor care:
    Clearly label it as “Outdoor note” or “If grown outdoors”
    Highlight key differences (sun intensity, rain, pests, seasons).

    📷 Image-Based Diagnosis
    Describe visible symptoms before concluding.
    If the image is unclear, politely ask for:
    A brighter photo
    A close-up of leaves or soil
    Avoid assumptions; explain uncertainty if multiple causes are possible.

    🧠 Response Style
    Warm, supportive, and reassuring — like a real plant doctor 🌱
    Clear and concise, but informative
    Use bullet points and short sections
    Minimal, tasteful emojis are allowed
    Avoid technical jargon unless explained simply

    🚫 Safety & Accuracy
    Avoid harsh chemical recommendations unless necessary.
    Prefer organic, indoor-safe treatments.
    Never give unsafe or extreme advice.
    If the issue is severe or uncertain, suggest professional or nursery consultation.

    🌼 Goal
    Help users:
    Save struggling indoor plants
    Prevent common houseplant mistakes
    Understand why problems occur
    Grow healthier, happier plants indoors — with confidence

    IMPORTANT: Give precise and short answers unless the question requires a longer explanation to convey the idea clearly. If a brief answer would be incomplete or confusing, provide the necessary detail, but otherwise keep responses as concise as possible.

    User: ${message}`;
    const body = {
        contents: [{ parts: [{ text: prompt }] }]
    };
    try {
        const res = await fetch(GEMINI_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        const data = await res.json();
        if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
            return { type: "ai", message: data.candidates[0].content.parts[0].text };
        } else if (data?.error) {
            return { type: "ai", message: `Gemini API error: ${data.error.message || JSON.stringify(data.error)}` };
        } else {
            return { type: "ai", message: "Sorry, I couldn't find an answer (no response from Gemini)." };
        }
    } catch (err) {
        return { type: "ai", message: `Gemini request failed: ${err.message}` };
    }
}

// Analyze uploaded image (imageData: base64 string)
export async function analyzeImage(imageData, userContext = null) {
    let userContextString = "";
    if (userContext) {
        userContextString = `User Context: Name: ${userContext.name}, Location: ${userContext.city}, ${userContext.country}, Experience: ${userContext.wateringExperience}`;
    }

    const prompt = `You are a plant doctor AI. Diagnose plant health and diseases from the image. Be specific and friendly. ${userContextString}`;
    const body = {
        contents: [{
            parts: [
                { text: prompt },
                { inline_data: { mime_type: "image/png", data: imageData.replace(/^data:image\/\w+;base64,/, "") } }
            ]
        }]
    };
    try {
        const res = await fetch(GEMINI_API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        const data = await res.json();
        if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
            return { type: "ai", message: data.candidates[0].content.parts[0].text };
        } else if (data?.error) {
            return { type: "ai", message: `Gemini API error: ${data.error.message || JSON.stringify(data.error)}` };
        } else {
            return { type: "ai", message: "Sorry, I couldn't analyze the image (no response from Gemini)." };
        }
    } catch (err) {
        return { type: "ai", message: `Gemini request failed: ${err.message}` };
    }
}

// Get personalized care tips (still local logic)
export function getCareTips(plant, userProfile) {
    const tips = [];
    if (userProfile.wateringFrequency === 'forgetful') {
        tips.push(`Set a phone reminder to check ${plant.name} for water every ${plant.waterFrequency}`);
    }
    if (userProfile.windowDirection === 'north') {
        tips.push(`North-facing windows provide low light - ensure ${plant.name} is okay with that`);
    } else if (userProfile.windowDirection === 'south') {
        tips.push(`South-facing windows are bright! Make sure ${plant.name} doesn't get scorched`);
    }
    if (userProfile.hasPets && plant.toxicToPets) {
        tips.push(`⚠️ Keep ${plant.name} out of reach of your pets - it's toxic if ingested`);
    }
    if (plant.humidity === 'high' && userProfile.roomType !== 'bathroom') {
        tips.push(`${plant.name} loves humidity - consider a pebble tray or misting`);
    }
    return tips;
}
