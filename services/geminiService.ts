
import { GoogleGenAI, Modality } from "@google/genai";
import { GEMINI_MODEL_NAME } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const generateCharacterWithProduct = async (
  characterImageBase64: string,
  characterMimeType: string,
  productImageBase64: string,
  productMimeType: string
): Promise<string | null> => {
  try {
    const prompt = `Based on the two images provided (a character and a product), generate a new image where the character is naturally using or interacting with the product. The final image MUST have the exact same dimensions and aspect ratio as the original character image. Do not add any text, watermarks, or borders. Output only the modified image.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              data: characterImageBase64,
              mimeType: characterMimeType,
            },
          },
          {
            inlineData: {
              data: productImageBase64,
              mimeType: productMimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    
    return null;

  } catch (error) {
    console.error("Error generating image with Gemini:", error);
    throw new Error("Failed to generate image. Please check the console for more details.");
  }
};
