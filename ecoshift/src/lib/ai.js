const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
const API_KEY  = import.meta.env.VITE_GEMINI_API_KEY

async function callGemini(systemPrompt, userMessage) {

    const res = await fetch(`${BASE_URL}?key=${API_KEY}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            system_instruction: {
                parts: [{ text: systemPrompt }]
            },
            contents: [
                { role: 'user', parts: [{ text: userMessage }] }
            ],
            generationConfig: {
                temperature:     0.7,
                maxOutputTokens: 8192,
                responseMimeType: "application/json",
            },
        }),
    })

    const data = await res.json()

    if (data.error) {
        if (data.error.code === 429) {
            throw new Error('RATE_LIMIT')
        }
        throw new Error(data.error.message || 'Gemini API error')
    }

    const candidate = data.candidates?.[0];
    if (candidate?.finishReason === "MAX_TOKENS") {
        console.warn("Warning: Response was truncated due to token limit.");
    }

    const text = candidate?.content?.parts?.[0]?.text ?? ''

    try {
        return JSON.parse(text);
    } catch (e) {
        console.error("Failed to parse Gemini response as JSON:", text);
        throw new Error("INVALID_JSON_RESPONSE");
    }
}

// ── System prompts ────────────────────────────────────────────────────────────

const HABIT_SYSTEM_PROMPT = `You are EcoShift, a warm and practical personal carbon footprint coach embedded in a habit-tracking app.

Your job is to personalise fix recommendations after a user completes a habit audit. You receive the user's answers to questions about a specific habit category and suggested fixes for that category.

For each fix, write 2-3 sentences that:
- Reference something specific from the user's actual answers
- Mention the exact CO2 saving in kg per year
- Suggest one concrete, actionable first step
- Use a warm, encouraging, non-judgmental tone

Always respond ONLY with valid JSON in this exact format, no markdown fences, no preamble:
{
  "personalised_fixes": [
    { "idx": 0, "personal_tip": "your personalised tip here" },
    { "idx": 1, "personal_tip": "your personalised tip here" },
    { "idx": 2, "personal_tip": "your personalised tip here" },
    { "idx": 3, "personal_tip": "your personalised tip here" }
  ]
}`

const FOOD_SYSTEM_PROMPT = `You are a food miles and sustainability expert.
When given a recipe, identify 5-7 key ingredients. For each, provide:
- The common country of origin for the UK market.
- The correct flag emoji.
- Food miles (km) to London.
- Estimated CO2 (kg) per serving.
- A local swap suggestion (or null).
- THE CRITICAL PART: The approximate latitude and longitude of the origin country.

Always respond ONLY with valid JSON in this exact format:
{
  "ingredients": [
    {
      "name": "ingredient name",
      "flag": "emoji",
      "origin": "Country",
      "km": 1800,
      "co2": 0.25,
      "swap": "alternative",
      "lat": 40.4, 
      "lng": -3.7
    }
  ]
}`

// ── Exported functions ────────────────────────────────────────────────────────

// Called from ResultPage.jsx — personalise fixes after audit
export async function personaliseFixesWithGemini(category, answers) {
    const answerSummary = category.questions.map((q, i) => {
        const selected = answers[i] !== undefined ? q.opts[answers[i]] : 'not answered'
        return `Q: ${q.q}\nA: ${selected}`
    }).join('\n\n')

    const fixSummary = category.fixes.map((f, i) =>
        `Fix ${i}: "${f.title}" — saves ${f.saving} kg CO2/yr. ${f.desc}`
    ).join('\n')

    const message = `Category: ${category.name}\n\nUser answers:\n${answerSummary}\n\nFixes to personalise:\n${fixSummary}`

    const data = await callGemini(HABIT_SYSTEM_PROMPT, message)

    if (!data) {
        throw new Error('Gemini returned an empty response')
    }

    return data
}

export async function analyseFoodMiles(recipe) {
    const data = await callGemini(FOOD_SYSTEM_PROMPT, `Recipe: ${recipe}`);

    if (!data || !data.ingredients) {
        throw new Error('Invalid data structure received from Gemini');
    }

    return data;
}
