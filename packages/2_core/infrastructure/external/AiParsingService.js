// packages/2_core/infrastructure/external/AiParsingService.js
import OpenAI from 'openai';

// The client is initialized once, using the .env variable
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// This is the "magic" - a detailed prompt that tells the AI
// exactly what JSON format we want.
const SYSTEM_PROMPT = `
You are an expert receipt processing assistant. A user will provide raw text
extracted from an OCR service. Your job is to parse this text
and return a clean, structured JSON object.

Your response MUST be a valid JSON object and nothing else.
Do not apologize, do not add extra text, just return the JSON.

The JSON object must follow this exact schema:
{
  "store_name": "string | null",
  "purchase_date": "string (YYYY-MM-DD) | null",
  "total": "number | null",
  "currency": "string (3-letter code, e.g. EUR) | null",
  "items": [
    {
      "name": "string",
      "quantity": "number | null",
      "price": "number | null"
    }
  ]
}

- If you cannot find a value, use null.
- For 'items', if you can't parse individual items, return an empty array [].
- Infer the purchase_date. If no year is present, assume the current year.
- Infer the currency from symbols ($, €, £) or text (USD, EUR).
`;

export class AiParsingService {
    async parseReceipt(ocrText) {
        console.log('--- REAL AI SERVICE: Calling OpenAI ---');

        try {
            const response = await openai.chat.completions.create({
                model: "gpt-4o-mini", // A great, fast, and cheap model for this
                messages: [
                    {
                        role: "system",
                        content: SYSTEM_PROMPT,
                    },
                    {
                        role: "user",
                        content: ocrText,
                    },
                ],
                response_format: { type: "json_object" }, // Critical!
            });

            const jsonResponse = response.choices[0].message.content;
            console.log('--- REAL AI: Parsing complete ---');
            return JSON.parse(jsonResponse);

        } catch (error) {
            console.error('OpenAI API Error:', error);
            throw new Error('Failed to parse receipt data with AI.');
        }
    }
}