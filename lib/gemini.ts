import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateInsights } from "@/lib/scoring";
import { DashboardSnapshot, InsightCard } from "@/lib/types";

export async function generateGeminiInsights(snapshot: DashboardSnapshot): Promise<InsightCard[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";

  if (!apiKey) {
    return generateInsights(snapshot);
  }

  try {
    const client = new GoogleGenerativeAI(apiKey);
    const model = client.getGenerativeModel({ model: modelName });
    const prompt = `
You are analyzing a user's dopamine economy data.
Return JSON as an array of exactly 3 objects with keys: title, body, type.
Types must be one of: pattern, warning, opportunity.
Make each insight specific, concise, and behaviorally useful.

Snapshot:
${JSON.stringify(snapshot, null, 2)}
`;

    const response = await model.generateContent(prompt);
    const text = response.response.text();
    const parsed = JSON.parse(text) as InsightCard[];

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return generateInsights(snapshot);
    }

    return parsed.slice(0, 3);
  } catch {
    return generateInsights(snapshot);
  }
}
