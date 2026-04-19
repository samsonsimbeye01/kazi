import { GoogleGenAI, Type, ThinkingLevel, Modality } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

export const geminiService = {
  /**
   * AI Matching Engine: Scores a gig against a user profile.
   */
  async matchGig(userProfile: any, gig: any) {
    const prompt = `
      Score the match between this user and this gig.
      User Profile: ${JSON.stringify(userProfile)}
      Gig Details: ${JSON.stringify(gig)}
      
      Return a JSON object with:
      - score: number (0-100)
      - reasons: string[]
      - matchPercentage: string (e.g. "92%")
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
            matchPercentage: { type: Type.STRING }
          },
          required: ["score", "reasons", "matchPercentage"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  },

  /**
   * Policy Validation: Checks content for compliance.
   */
  async validateContent(content: string) {
    const prompt = `
      Validate the following gig description for policy compliance.
      Check for: child safety, illegal activity, gambling, adult content, weapons, drugs.
      Content: "${content}"
      
      Return a JSON object with:
      - isValid: boolean
      - violations: string[]
      - suggestion: string
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isValid: { type: Type.BOOLEAN },
            violations: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestion: { type: Type.STRING }
          },
          required: ["isValid", "violations", "suggestion"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  },

  /**
   * Maps Grounding: Get nearby opportunities or location info.
   */
  async getNearbyInfo(location: string, query: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find ${query} near ${location}. Provide a list of places with their names and addresses.`,
      config: {
        tools: [{ googleMaps: {} }]
      }
    });

    return {
      text: response.text,
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  },

  /**
   * Image Generation: Generates high-quality images with specified aspect ratio.
   */
  async generateImage(prompt: string, aspectRatio: string = "1:1", studioQuality: boolean = false) {
    const model = studioQuality ? "gemini-3-pro-image-preview" : "gemini-3.1-flash-image-preview";
    
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any,
          imageSize: "1K"
        }
      }
    });

    const imagePart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (imagePart?.inlineData) {
      return `data:image/png;base64,${imagePart.inlineData.data}`;
    }
    throw new Error("Failed to generate image");
  },

  /**
   * Image Analysis: Analyzes uploaded photos using Gemini Pro.
   */
  async analyzeImage(imageData: string, mimeType: string, prompt: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          { inlineData: { data: imageData.split(',')[1], mimeType } },
          { text: prompt }
        ]
      }
    });

    return response.text;
  },

  /**
   * Low Latency Response: Quick AI assistance.
   */
  async getLowLatencyResponse(prompt: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }
      }
    });

    return response.text;
  }
};
