import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const DEFAULT_MODEL = "gemini-3-flash-preview";
const SYSTEM_PROMPT = (prompt: string) => `Extract invoice details from this text: "${prompt}". 
    Format the response as a JSON object matching the schema. 
    Current year is ${new Date().getFullYear()}. 
    If some details are missing, provide empty strings or reasonable defaults.`;

export async function parseInvoicePrompt(prompt: string) {
  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: SYSTEM_PROMPT(prompt),
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          clientName: { type: Type.STRING },
          clientEmail: { type: Type.STRING },
          clientAddress: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                description: { type: Type.STRING },
                quantity: { type: Type.NUMBER },
                rate: { type: Type.NUMBER },
              },
              required: ["description", "quantity", "rate"],
            },
          },
          notes: { type: Type.STRING },
        },
        required: ["clientName", "items"],
      },
    },
  });

  return JSON.parse(response.text);
}
