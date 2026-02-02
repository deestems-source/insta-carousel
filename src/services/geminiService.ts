import { GoogleGenAI } from "@google/genai";

export async function suggestCaption(imageBase64: string, prompt?: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Extract mime type from the data URL, e.g., "data:image/png;base64,..."
  // Fallback to 'image/jpeg' if extraction fails.
  const mimeType = imageBase64.substring(5, imageBase64.indexOf(';')) || 'image/jpeg';
  
  const imagePart = {
    inlineData: {
      mimeType: mimeType,
      data: imageBase64.split(',')[1],
    },
  };

  const textPart = {
    text: prompt 
      ? `На основе этого изображения и моей идеи "${prompt}", напиши короткую, эффектную подпись для Instagram (макс. 100 символов) на РУССКОМ языке. Сделай её эстетичной и глубокой. Выдай только текст.`
      : "Предложи короткую, эффектную и осмысленную подпись для этого фото в Instagram (макс. 100 символов) на РУССКОМ языке. Выдай только текст подписи."
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [imagePart, textPart] },
      config: {
        temperature: 0.7,
        topP: 0.95,
      }
    });

    return response.text?.trim() || "Прекрасный момент.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Не удалось получить подсказку от ИИ.";
  }
}