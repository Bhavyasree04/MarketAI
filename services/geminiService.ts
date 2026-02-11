
import { GoogleGenAI, Type } from "@google/genai";
import { CampaignData, PitchData, Lead, Persona } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCampaign = async (params: {
  product: string,
  audience: string,
  platform: string,
  budget: string,
  goal: string
}): Promise<CampaignData> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate a detailed marketing campaign for:
      Product: ${params.product}
      Target Audience: ${params.audience}
      Platform: ${params.platform}
      Budget Range: ${params.budget}
      Goal: ${params.goal}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
          strategy: { type: Type.STRING },
          contentIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
          adCopies: { type: Type.ARRAY, items: { type: Type.STRING } },
          ctaSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          estimatedROI: { type: Type.STRING },
        },
        required: ["objectives", "strategy", "contentIdeas", "adCopies", "ctaSuggestions", "estimatedROI"]
      }
    }
  });
  const text = response.text;
  if (!text) throw new Error("No response text from AI");
  return JSON.parse(text);
};

export const generateSalesPitch = async (params: {
  product: string,
  persona: string,
  industry: string,
  companySize: string,
  budget: string
}): Promise<PitchData> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate a high-converting sales pitch for:
      Product: ${params.product}
      Customer Persona: ${params.persona}
      Industry: ${params.industry}
      Company Size: ${params.companySize}
      Budget: ${params.budget}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          pitch30s: { type: Type.STRING },
          valueProp: { type: Type.STRING },
          differentiators: { type: Type.ARRAY, items: { type: Type.STRING } },
          painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          cta: { type: Type.STRING },
          emailTemplate: { type: Type.STRING },
          linkedinTemplate: { type: Type.STRING },
        },
        required: ["pitch30s", "valueProp", "differentiators", "painPoints", "cta", "emailTemplate", "linkedinTemplate"]
      }
    }
  });
  const text = response.text;
  if (!text) throw new Error("No response text from AI");
  return JSON.parse(text);
};

export const scoreLead = async (leadInfo: Partial<Lead>): Promise<Partial<Lead>> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Evaluate this sales lead and provide a numeric score 0-100:
      Name: ${leadInfo.name}
      Budget: $${leadInfo.budget}
      Need: ${leadInfo.need}
      Urgency: ${leadInfo.urgency}
      Authority: ${leadInfo.authority}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER, description: "A score from 0 to 100 based on BANT criteria." },
          category: { type: Type.STRING, description: "Must be one of: Hot, Warm, Lukewarm, Cold" },
          reasoning: { type: Type.STRING, description: "Detailed sales strategy reasoning." },
          probability: { type: Type.STRING, description: "Percentage probability of closing, e.g. 75%" }
        },
        required: ["score", "category", "reasoning", "probability"]
      }
    }
  });
  const text = response.text;
  if (!text) throw new Error("No response text from AI");
  return JSON.parse(text);
};

export const generateTrends = async (industry: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze and provide real-time marketing trends for the ${industry} industry. Use markdown with bold headers and bullet points.`
  });
  return response.text || "No trends generated.";
};

export const generatePersona = async (product: string): Promise<Persona> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Generate a detailed ideal customer persona for this product: ${product}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          demographics: { type: Type.STRING },
          behavior: { type: Type.STRING },
          painPoints: { type: Type.STRING },
          triggers: { type: Type.STRING },
          platforms: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["name", "demographics", "behavior", "painPoints", "triggers", "platforms"]
      }
    }
  });
  const text = response.text;
  if (!text) throw new Error("No response text from AI");
  return JSON.parse(text);
};

export const analyzeProductImage = async (base64Image: string, mimeType: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: mimeType } },
        { text: "Analyze this product image. Provide: 1. Visual aesthetic description. 2. Target demographic appeal. 3. Suggested marketing messaging. 4. Social media photography tips for this specific item. Use Markdown." }
      ]
    }
  });
  return response.text || "Could not analyze image.";
};

export const getChatbotResponse = async (history: {role: string, text: string}[], message: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      ...history.map(h => ({ role: h.role as 'user' | 'model', parts: [{ text: h.text }] })),
      { role: 'user', parts: [{ text: message }] }
    ],
    config: {
      systemInstruction: "You are an expert Marketing & Sales consultant AI assistant."
    }
  });
  return response.text || "I'm sorry, I couldn't process your request.";
};
