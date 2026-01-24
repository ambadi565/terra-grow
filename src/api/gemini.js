// Vercel serverless function for Gemini 2.5 Flash
// Place your Gemini API key in Vercel environment variables as GEMINI_API_KEY

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { message, imageData } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;
  const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  let body;
  if (imageData) {
    body = {
      contents: [{
        parts: [
          { text: "You are a plant doctor AI. Diagnose plant health and diseases from the image. Be specific and friendly." },
          { inline_data: { mime_type: "image/png", data: imageData.replace(/^data:image\/\w+;base64,/, "") } }
        ]
      }]
    };
  } else {
    body = {
      contents: [{ parts: [{ text: `You are a plant doctor AI. Diagnose plant problems, give care advice, and answer questions. Be specific and friendly.\n\nUser: ${message}` }] }]
    };
  }

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't find an answer.";
    res.status(200).json({ message: answer });
  } catch (err) {
    res.status(500).json({ error: "Gemini API error", details: err.message });
  }
}
