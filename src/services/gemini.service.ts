import { Injectable } from '@angular/core';
import { GoogleGenAI, Type, SchemaType } from "@google/genai";

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env['API_KEY'] || '' });
  }

  async generatePlan(goal: string): Promise<any[]> {
    if (!goal.trim()) return [];

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `قم بإنشاء خطة مهام مفصلة وعملية لتحقيق الهدف التالي: "${goal}". 
                   يجب أن تكون المهام محددة وقابلة للتنفيذ.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "عنوان المهمة باللغة العربية" },
                description: { type: Type.STRING, description: "وصف موجز للمهمة" },
                priority: { type: Type.STRING, enum: ["عالية", "متوسطة", "منخفضة"] },
                estimatedMinutes: { type: Type.NUMBER, description: "الوقت المقدر بالدقائق" }
              },
              required: ["title", "priority", "estimatedMinutes"]
            }
          }
        }
      });

      const text = response.text;
      if (!text) return [];
      return JSON.parse(text);
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw error;
    }
  }
}