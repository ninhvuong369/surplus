
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeInventory = async (data: any) => {
  const prompt = `Analyze this inventory data: ${JSON.stringify(data)}. 
  Provide a brief summary in Vietnamese about: 
  1. Items with low stock.
  2. Unusual movement patterns.
  3. Recommendations for stock optimization.
  Keep it concise and professional.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Không thể kết nối với AI để phân tích dữ liệu lúc này.";
  }
};

export const validateImportData = async (rows: any[]) => {
  const prompt = `Validate the following warehouse import rows for logical errors (e.g., negative quantities, strange units, invalid SKU patterns). 
  Data: ${JSON.stringify(rows)}.
  Return a JSON array of issues: {row: number, message: string}. If no issues, return empty array.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return [];
  }
};
