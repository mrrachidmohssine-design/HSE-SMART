
import { GoogleGenAI, Type } from "@google/genai";
import { HSEItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeObservation = async (item: HSEItem) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `En tant qu'expert HSE, analyse cette observation de non-conformité : "${item.observation}" pour le point d'audit "${item.label}". Propose une action corrective immédiate et une mesure préventive à long terme.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            immediateAction: { type: Type.STRING },
            longTermPrevention: { type: Type.STRING },
            suggestedSeverity: { type: Type.STRING, description: "LOW, MEDIUM, HIGH, CRITICAL" }
          },
          required: ["immediateAction", "longTermPrevention", "suggestedSeverity"]
        }
      }
    });
    
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
};
